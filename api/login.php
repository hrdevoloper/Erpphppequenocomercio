<?php
// api/login.php
require 'db.php';

session_start();

$input = json_decode(file_get_contents('php://input'), true);

$email = $input['email'] ?? '';
$senha = $input['senha'] ?? '';

if (empty($email) || empty($senha)) {
    http_response_code(400);
    echo json_encode(['error' => 'Email e senha são obrigatórios.']);
    exit;
}

$stmt = $pdo->prepare("SELECT * FROM usuarios WHERE email = ?");
$stmt->execute([$email]);
$usuario = $stmt->fetch();

if ($usuario && password_verify($senha, $usuario['senha'])) {
    // Senha correta! Iniciar a sessão.
    $_SESSION['usuario_id'] = $usuario['id'];
    $_SESSION['usuario_nome'] = $usuario['nome'];
    $_SESSION['nivel_acesso'] = $usuario['nivel_acesso'];
    
    echo json_encode([
        'message' => 'Login bem-sucedido!',
        'usuario' => [
            'nome' => $usuario['nome'],
            'nivel_acesso' => $usuario['nivel_acesso']
        ]
    ]);
} else {
    // Credenciais inválidas
    http_response_code(401);
    echo json_encode(['error' => 'Email ou senha inválidos.']);
}