<?php
// api/despesas.php
require 'db.php';

$method = $_SERVER['REQUEST_METHOD'];
$input = json_decode(file_get_contents('php://input'), true);

switch ($method) {
    case 'GET':
        $query = "SELECT * FROM contas_a_pagar ORDER BY CASE status WHEN 'Pendente' THEN 1 ELSE 2 END, data_vencimento";
        $stmt = $pdo->query($query);
        echo json_encode($stmt->fetchAll());
        break;
    case 'POST':
        if (isset($input['action']) && $input['action'] == 'pay') {
            $id = $input['id'];
            $sql = "UPDATE contas_a_pagar SET status='Pago', data_pagamento=CURDATE() WHERE id=?";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([$id]);
            echo json_encode(['message' => 'Despesa marcada como paga!']);
        } else {
            $sql = "INSERT INTO contas_a_pagar (descricao, valor, data_vencimento, status) VALUES (?, ?, ?, 'Pendente')";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([$input['descricao'], $input['valor'], $input['data_vencimento']]);
            echo json_encode(['id' => $pdo->lastInsertId(), 'message' => 'Despesa adicionada!']);
        }
        break;
    case 'PUT':
        $id = $input['id'];
        $sql = "UPDATE contas_a_pagar SET descricao=?, valor=?, data_vencimento=? WHERE id=?";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([$input['descricao'], $input['valor'], $input['data_vencimento'], $id]);
        echo json_encode(['message' => 'Despesa atualizada!']);
        break;
    case 'DELETE':
        $id = $_GET['id'];
        $stmt = $pdo->prepare("DELETE FROM contas_a_pagar WHERE id=?");
        $stmt->execute([$id]);
        echo json_encode(['message' => 'Despesa excluída!']);
        break;
}