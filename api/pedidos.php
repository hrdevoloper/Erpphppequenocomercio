<?php
// api/pedidos.php
require 'db.php';
// ATENÇÃO: Se for reativar o login, descomente as 2 linhas abaixo
// require 'auth_check.php'; 
// require_auth('caixa');

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        // Lista os pedidos para o painel do PDV
        $stmt = $pdo->query("SELECT * FROM pedidos ORDER BY data_pedido DESC LIMIT 100");
        echo json_encode($stmt->fetchAll());
        break;

    case 'POST':
        // Recebe um novo pedido da loja online
        $input = json_decode(file_get_contents('php://input'), true);

        $sql = "INSERT INTO pedidos (nome_cliente, contato_cliente, endereco_cliente, itens_pedido, total, observacoes) VALUES (?, ?, ?, ?, ?, ?)";
        $stmt = $pdo->prepare($sql);
        
        $stmt->execute([
            $input['nome_cliente'],
            $input['contato_cliente'],
            $input['endereco_cliente'],
            json_encode($input['cart']), // Converte o array do carrinho para JSON
            $input['total'],
            $input['observacoes'] ?? ''
        ]);
        
        echo json_encode(['id' => $pdo->lastInsertId(), 'message' => 'Pedido recebido com sucesso!']);
        break;
    
    case 'PUT':
        // Atualiza o status de um pedido (será usado no Módulo 2)
        $input = json_decode(file_get_contents('php://input'), true);
        $id = $_GET['id'] ?? null;

        if ($id && isset($input['status'])) {
            $sql = "UPDATE pedidos SET status = ? WHERE id = ?";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([$input['status'], $id]);
            echo json_encode(['message' => 'Status do pedido atualizado.']);
        } else {
            http_response_code(400);
            echo json_encode(['error' => 'ID do pedido ou novo status não fornecido.']);
        }
        break;
}