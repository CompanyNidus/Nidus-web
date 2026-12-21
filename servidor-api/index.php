<?php
// Servicio de la base de datos de Avícola Nidus (precios, promociones y cuentas del panel).
// Las claves están en config.php, que vive solo en el servidor: nunca va a GitHub.
declare(strict_types=1);

$cfg = require __DIR__ . '/config.php';
const SESSION_DAYS = 30;
const MAX_USERS = 8;

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (in_array($origin, $cfg['origins'], true)) {
    header("Access-Control-Allow-Origin: $origin");
    header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, X-Nidus-Token');
    header('Access-Control-Max-Age: 86400');
}
header('Vary: Origin');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, max-age=0');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex');

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
if ($method === 'OPTIONS') {
    http_response_code(204);
    exit;
}

function out(array $data, int $code = 200): never
{
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function fail(string $message, int $code = 400): never
{
    out(['error' => $message], $code);
}

try {
    $db = new PDO(
        "mysql:host={$cfg['db_host']};dbname={$cfg['db_name']};charset=utf8mb4",
        $cfg['db_user'],
        $cfg['db_pass'],
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC, PDO::ATTR_EMULATE_PREPARES => false]
    );

    $p = $cfg['prefix'];
    $db->exec("CREATE TABLE IF NOT EXISTS {$p}users (id INT AUTO_INCREMENT PRIMARY KEY, email VARCHAR(190) NOT NULL UNIQUE, pass VARCHAR(255) NOT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP) DEFAULT CHARSET=utf8mb4");
    // Rol de cada cuenta: las que ya existían siguen siendo administradoras.
    if (!$db->query("SHOW COLUMNS FROM {$p}users LIKE 'role'")->fetch()) {
        $db->exec("ALTER TABLE {$p}users ADD COLUMN role VARCHAR(10) NOT NULL DEFAULT 'admin'");
    }
    // Permisos por sección de cada empleado (0 no ve, 1 ve, 2 edita). Vacío = los de siempre.
    if (!$db->query("SHOW COLUMNS FROM {$p}users LIKE 'perms'")->fetch()) {
        $db->exec("ALTER TABLE {$p}users ADD COLUMN perms VARCHAR(400) NULL");
    }
    $db->exec("CREATE TABLE IF NOT EXISTS {$p}sessions (token_hash CHAR(64) PRIMARY KEY, user_id INT NOT NULL, expires_at BIGINT NOT NULL) DEFAULT CHARSET=utf8mb4");
    $db->exec("CREATE TABLE IF NOT EXISTS {$p}catalog (id TINYINT PRIMARY KEY, data MEDIUMTEXT NOT NULL, updated_by VARCHAR(190) NOT NULL) DEFAULT CHARSET=utf8mb4");
    // Cada acción del sistema de inventario (venta, entrada, gasto…) se guarda como un registro que nunca se edita.
    $db->exec("CREATE TABLE IF NOT EXISTS {$p}events (id BIGINT AUTO_INCREMENT PRIMARY KEY, cid CHAR(36) NOT NULL UNIQUE, type VARCHAR(40) NOT NULL, data MEDIUMTEXT NOT NULL, by_email VARCHAR(190) NOT NULL, at BIGINT NOT NULL) DEFAULT CHARSET=utf8mb4");
    $db->exec("CREATE TABLE IF NOT EXISTS {$p}attempts (ip VARCHAR(45) NOT NULL, at BIGINT NOT NULL, KEY ip_at (ip, at)) DEFAULT CHARSET=utf8mb4");

    $query = function (string $sql, array $args = []) use ($db): PDOStatement {
        $st = $db->prepare($sql);
        $st->execute($args);
        return $st;
    };
    $countUsers = fn (): int => (int) $query("SELECT COUNT(*) FROM {$p}users")->fetchColumn();

    $body = [];
    if ($method === 'POST') {
        $raw = file_get_contents('php://input', false, null, 0, 60000);
        $body = json_decode($raw ?: '[]', true);
        if (!is_array($body)) fail('Datos no válidos.');
    }
    $text = fn (string $k): string => is_string($body[$k] ?? null) ? $body[$k] : '';

    // ── Freno a quien intente adivinar contraseñas: 8 fallos cada 15 minutos ──
    $ip = substr($_SERVER['REMOTE_ADDR'] ?? '', 0, 45);
    $checkLimit = function () use ($query, $p, $ip) {
        $query("DELETE FROM {$p}attempts WHERE at < ?", [time() - 900]);
        if ((int) $query("SELECT COUNT(*) FROM {$p}attempts WHERE ip = ?", [$ip])->fetchColumn() >= 8) {
            fail('Demasiados intentos. Espera unos minutos y vuelve a intentar.', 429);
        }
    };
    $miss = function (string $message) use ($query, $p, $ip): never {
        $query("INSERT INTO {$p}attempts (ip, at) VALUES (?, ?)", [$ip, time()]);
        fail($message, 401);
    };

    // Las mismas reglas de src/admin/sistema/permisos.ts.
    $permsOf = function (array $u): array {
        $all = ['inventario' => 2, 'vender' => 2, 'domicilios' => 2, 'clientes' => 2, 'caja' => 2, 'gastos' => 2, 'negocio' => 2, 'precios' => 2];
        if (($u['role'] ?? 'admin') !== 'empleado') return $all;
        $r = ['inventario' => 2, 'vender' => 2, 'domicilios' => 2, 'clientes' => 2, 'caja' => 2, 'gastos' => 2, 'negocio' => 0, 'precios' => 1];
        $saved = json_decode((string) ($u['perms'] ?? ''), true);
        if (is_array($saved)) foreach ($r as $k => $_) if (isset($saved[$k]) && in_array($saved[$k], [0, 1, 2], true)) $r[$k] = $saved[$k];
        return $r;
    };
    $sectionOf = function (string $type, array $d): ?string {
        if (preg_match('/^(entrada|pesaje|mover|picado|danado|lote)\b/', $type)) return 'inventario';
        if ($type === 'venta.registrar') return ($d['tipo'] ?? '') === 'domicilio' ? 'domicilios' : 'vender';
        if (preg_match('/^(carro|viaje|carga|domicilio|destinos|dia)\./', $type)) return 'domicilios';
        if (str_starts_with($type, 'cliente.')) return 'clientes';
        if (str_starts_with($type, 'caja.')) return 'caja';
        if ($type === 'gasto.registrar') return (($d['tipo'] ?? '') === 'caja' || ($d['deCaja'] ?? false) === true) ? 'gastos' : 'negocio';
        if (preg_match('/^(fijo|config|personas)\./', $type)) return 'negocio';
        if (str_starts_with($type, 'precios.')) return 'precios';
        return null;
    };
    $newSession = function (int $userId, string $email, string $role, array $perms) use ($query, $p): never {
        $token = bin2hex(random_bytes(32));
        $expires = time() + SESSION_DAYS * 86400;
        $query("DELETE FROM {$p}sessions WHERE expires_at < ?", [time()]);
        $query("INSERT INTO {$p}sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)", [hash('sha256', $token), $userId, $expires]);
        out(['token' => $token, 'email' => $email, 'role' => $role, 'perms' => $perms, 'expiresAt' => $expires * 1000]);
    };

    $requireUser = function () use ($query, $p): array {
        $token = $_SERVER['HTTP_X_NIDUS_TOKEN'] ?? '';
        $user = $token === '' ? false : $query(
            "SELECT u.id, u.email, u.pass, u.role, u.perms FROM {$p}sessions s JOIN {$p}users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > ?",
            [hash('sha256', $token), time()]
        )->fetch();
        if (!$user) fail('Tu sesión venció. Vuelve a ingresar.', 401);
        return $user;
    };

    $requireAdmin = function () use ($requireUser): array {
        $user = $requireUser();
        if ($user['role'] !== 'admin') fail('Eso solo lo puede hacer un administrador.', 403);
        return $user;
    };
    $requirePerm = function (string $section) use ($requireUser, $permsOf): array {
        $user = $requireUser();
        if ($permsOf($user)[$section] < 2) fail('No tienes permiso para eso. Pídeselo a un administrador.', 403);
        return $user;
    };
    $role = fn (): string => $text('role') === 'empleado' ? 'empleado' : 'admin';
    $permsIn = function () use ($body): ?string {
        if (!is_array($body['perms'] ?? null)) return null;
        $r = [];
        foreach (['inventario', 'vender', 'domicilios', 'clientes', 'caja', 'gastos', 'negocio', 'precios'] as $k) if (in_array($body['perms'][$k] ?? null, [0, 1, 2], true)) $r[$k] = $body['perms'][$k];
        return json_encode($r);
    };

    $validAccount = function (string $email, string $password) {
        if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 190) fail('Ese correo no es válido.');
        if (strlen($password) < 8) fail('La contraseña debe tener al menos 8 caracteres.');
        if (strlen($password) > 72) fail('La contraseña es demasiado larga.');
    };

    switch ($method . ' ' . ($_GET['r'] ?? '')) {
        // Público: la página lee los precios.
        case 'GET catalog':
            $row = $query("SELECT data FROM {$p}catalog WHERE id = 1")->fetchColumn();
            out(['catalog' => $row ? json_decode($row) : null]);

        case 'GET status':
            out(['needsSetup' => $countUsers() === 0]);

        // Primera cuenta: pide el código de activación y solo funciona una vez.
        case 'POST setup':
            $checkLimit();
            if ($countUsers() > 0) fail('El panel ya está activado. Ingresa con tu cuenta.', 403);
            if (!hash_equals($cfg['setup_code'], strtoupper(trim($text('code'))))) $miss('El código de activación no es correcto.');
            $email = strtolower(trim($text('email')));
            $validAccount($email, $text('password'));
            $query("INSERT INTO {$p}users (email, pass) VALUES (?, ?)", [$email, password_hash($text('password'), PASSWORD_DEFAULT)]);
            $newSession((int) $db->lastInsertId(), $email, 'admin', $permsOf(['role' => 'admin']));

        case 'POST login':
            $checkLimit();
            $email = strtolower(trim($text('email')));
            $user = $query("SELECT id, email, pass, role, perms FROM {$p}users WHERE email = ?", [$email])->fetch();
            if (!$user || !password_verify($text('password'), $user['pass'])) $miss('Correo o contraseña incorrectos.');
            $newSession((int) $user['id'], $user['email'], $user['role'], $permsOf($user));

        case 'POST logout':
            $query("DELETE FROM {$p}sessions WHERE token_hash = ?", [hash('sha256', $_SERVER['HTTP_X_NIDUS_TOKEN'] ?? '')]);
            out(['ok' => true]);

        // Solo administradores: publicar precios, promociones y productos agotados.
        case 'POST catalog':
            $user = $requirePerm('precios');
            $c = $body['catalog'] ?? null;
            if (!is_array($c)) fail('Datos no válidos.');
            $updatedAt = gmdate('Y-m-d\TH:i:s\Z');
            $json = json_encode(
                ['prices' => (object) ($c['prices'] ?? []), 'promos' => (object) ($c['promos'] ?? []), 'soldOut' => (object) array_filter((array) ($c['soldOut'] ?? []), fn($v, $k) => $v === true && preg_match('/^(detal|mayor):[a-z0-9-]{1,30}$/', $k), ARRAY_FILTER_USE_BOTH), 'updatedAt' => $updatedAt],
                JSON_UNESCAPED_UNICODE
            );
            if ($json === false || strlen($json) > 40000) fail('Los datos son demasiado grandes.');
            $query("REPLACE INTO {$p}catalog (id, data, updated_by) VALUES (1, ?, ?)", [$json, $user['email']]);
            out(['updatedAt' => $updatedAt]);

        // Sistema de inventario: leer los registros nuevos (desde el número `since`).
        case 'GET events':
            $user = $requireUser();
            $perms = $permsOf($user);
            // Sin permiso para los gastos del negocio, ni siquiera le llegan.
            $visible = $perms['negocio'] > 0 ? '' : "AND type NOT LIKE 'fijo.%' AND type NOT LIKE 'config.%' AND type NOT LIKE 'personas.%' AND (type <> 'gasto.registrar' OR data LIKE '%\"tipo\":\"caja\"%' OR data LIKE '%\"deCaja\":true%')";
            $since = max(0, (int) ($_GET['since'] ?? 0));
            $rows = $query("SELECT id, cid, type, data, by_email, at FROM {$p}events WHERE id > ? {$visible} ORDER BY id LIMIT 2000", [$since])->fetchAll();
            out(['role' => $user['role'], 'perms' => $perms, 'events' => array_map(fn ($r) => [
                'id' => (int) $r['id'], 'cid' => $r['cid'], 'type' => $r['type'],
                'data' => json_decode($r['data']), 'by' => $r['by_email'], 'at' => (int) $r['at'],
            ], $rows)]);

        // Sistema de inventario: guardar un registro nuevo. Si el mismo `cid` llega dos veces (mala señal, reintento) no se duplica.
        case 'POST event':
            $user = $requireUser();
            $cid = $text('cid');
            $type = $text('type');
            if (!preg_match('/^[0-9a-f-]{36}$/', $cid)) fail('Datos no válidos.');
            if (!preg_match('/^[a-z_]{2,20}\.[a-z_]{2,20}$/', $type) && !preg_match('/^[a-z_]{2,20}$/', $type)) fail('Datos no válidos.');
            $json = json_encode($body['data'] ?? new stdClass(), JSON_UNESCAPED_UNICODE);
            if ($json === false || strlen($json) > 20000) fail('Los datos son demasiado grandes.');
            if ($user['role'] !== 'admin') {
                $perms = $permsOf($user);
                $data = is_array($body['data'] ?? null) ? $body['data'] : [];
                $section = $sectionOf($type, $data);
                if ($type === 'anular') {
                    // Deshacer algo pide el mismo permiso que hacerlo.
                    $ref = $query("SELECT type, data FROM {$p}events WHERE id = ? OR cid = ?", [(int) ($data['ref'] ?? 0), is_string($data['cid'] ?? null) ? $data['cid'] : ''])->fetch();
                    $section = $ref ? $sectionOf($ref['type'], json_decode($ref['data'], true) ?: []) : null;
                }
                $blocked = ($section !== null && $perms[$section] < 2)
                    || ($type === 'cliente.guardar' && !empty($data['precios']) && $perms['precios'] < 2)
                    || ($type === 'usuario.nombre' && isset($data['email']) && strtolower((string) $data['email']) !== strtolower($user['email']));
                if ($blocked) fail('No tienes permiso para eso. Pídeselo a un administrador.', 403);
            }
            $old = $query("SELECT id, at FROM {$p}events WHERE cid = ?", [$cid])->fetch();
            if ($old) out(['id' => (int) $old['id'], 'at' => (int) $old['at'], 'repeated' => true]);
            $at = (int) round(microtime(true) * 1000);
            $query("INSERT INTO {$p}events (cid, type, data, by_email, at) VALUES (?, ?, ?, ?, ?)", [$cid, $type, $json, $user['email'], $at]);
            out(['id' => (int) $db->lastInsertId(), 'at' => $at]);

        case 'GET users':
            $me = $requireAdmin();
            $list = $query("SELECT id, email, role, perms FROM {$p}users ORDER BY id")->fetchAll();
            out(['users' => array_map(fn ($u) => ['id' => (int) $u['id'], 'email' => $u['email'], 'role' => $u['role'], 'perms' => $permsOf($u), 'me' => (int) $u['id'] === (int) $me['id']], $list)]);

        case 'POST users':
            $requireAdmin();
            $email = strtolower(trim($text('email')));
            $validAccount($email, $text('password'));
            if ($countUsers() >= MAX_USERS) fail('Ya hay ' . MAX_USERS . ' cuentas. Quita una para agregar otra.');
            if ($query("SELECT id FROM {$p}users WHERE email = ?", [$email])->fetch()) fail('Ese correo ya tiene cuenta.');
            $query("INSERT INTO {$p}users (email, pass, role, perms) VALUES (?, ?, ?, ?)", [$email, password_hash($text('password'), PASSWORD_DEFAULT), $role(), $permsIn()]);
            out(['ok' => true]);

        case 'POST users-role':
            $me = $requireAdmin();
            $id = (int) ($body['id'] ?? 0);
            if ($id === (int) $me['id']) fail('No puedes cambiar tu propio permiso.');
            $query("UPDATE {$p}users SET role = ?, perms = ? WHERE id = ?", [$role(), $permsIn(), $id]);
            out(['ok' => true]);

        case 'POST users-delete':
            $me = $requireAdmin();
            $id = (int) ($body['id'] ?? 0);
            if ($id === (int) $me['id']) fail('No puedes quitar tu propia cuenta.');
            $query("DELETE FROM {$p}sessions WHERE user_id = ?", [$id]);
            $query("DELETE FROM {$p}users WHERE id = ?", [$id]);
            out(['ok' => true]);

        case 'POST password':
            $me = $requireUser();
            $checkLimit();
            if (!password_verify($text('current'), $me['pass'])) $miss('La contraseña actual no es correcta.');
            $validAccount($me['email'], $text('password'));
            $query("UPDATE {$p}users SET pass = ? WHERE id = ?", [password_hash($text('password'), PASSWORD_DEFAULT), $me['id']]);
            // Cierra las demás sesiones abiertas de esta cuenta.
            $query("DELETE FROM {$p}sessions WHERE user_id = ? AND token_hash <> ?", [$me['id'], hash('sha256', $_SERVER['HTTP_X_NIDUS_TOKEN'])]);
            out(['ok' => true]);

        default:
            fail('No encontrado.', 404);
    }
} catch (Throwable $e) {
    error_log('nidus-api: ' . $e->getMessage());
    fail('Hubo un problema en el servidor. Inténtalo de nuevo.', 500);
}
