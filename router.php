<?php
declare(strict_types=1);

$uri = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';

if (preg_match('#^/api(?:/|$)#', $uri)) {
    require __DIR__ . '/api/index.php';
    return true;
}

$file = __DIR__ . $uri;
if ($uri !== '/' && is_file($file) && !is_dir($file)) {
    return false;
}

if ($uri === '/' || $uri === '/index.php') {
    header('Location: /public/app.html', true, 302);
    exit;
}

return false;
