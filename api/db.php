<?php
// api/db.php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    exit;
}

// ===================================================================
// == ATENÇÃO: PREENCHA COM OS DADOS DO SEU SERVIDOR DE HOSPEDAGEM ==
// ===================================================================

$host = 'localhost'; // Na maioria das hospedagens, este valor é 'localhost'.
$dbname = ''; // Ex: seunome_pdv
$user = '';   // Ex: seunome_user
$pass = '';   // A senha que você criou para o usuário acima.

// ===================================================================
// ===================================================================

try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8mb4", $user, $pass);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
} catch (PDOException $e) {
    http_response_code(500);
    // Em produção, é uma boa prática não exibir a mensagem de erro detalhada.
    // Você pode registrar o erro em um arquivo de log.
    error_log('Erro de Conexão com Banco de Dados: ' . $e->getMessage());
    echo json_encode(['error' => 'Falha na conexão com o servidor.']);
    exit;
}
