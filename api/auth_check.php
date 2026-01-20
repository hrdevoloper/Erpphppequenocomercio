<?php
// api/auth_check.php
session_start();

function require_auth($required_level = 'caixa') {
    if (!isset($_SESSION['usuario_id'])) {
        http_response_code(401); // Não autorizado
        echo json_encode(['error' => 'Acesso não autorizado. Por favor, faça o login.']);
        exit;
    }

    $user_level = $_SESSION['nivel_acesso'];
    $levels = ['caixa' => 1, 'gerente' => 2, 'admin' => 3];

    if ($levels[$user_level] < $levels[$required_level]) {
        http_response_code(403); // Proibido
        echo json_encode(['error' => 'Você não tem permissão para realizar esta ação.']);
        exit;
    }
}