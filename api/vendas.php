<?php
// api/vendas.php
require 'db.php';

$method = $_SERVER['REQUEST_METHOD'];
$input = json_decode(file_get_contents('php://input'), true);

switch ($method) {
    case 'GET':
        $id = $_GET['id'] ?? null;
        if ($id) {
            $stmt = $pdo->prepare("SELECT v.*, iv.quantidade, iv.preco_unitario, p.nome as produto_nome, p.vendido_por_quilo 
                                   FROM vendas v
                                   JOIN itens_venda iv ON v.id = iv.venda_id
                                   JOIN produtos p ON iv.produto_id = p.id
                                   WHERE v.id = ?");
            $stmt->execute([$id]);
            $saleDetails = $stmt->fetchAll(PDO::FETCH_GROUP | PDO::FETCH_ASSOC);
            echo json_encode($saleDetails[$id] ?? []);

        } else {
            $period = $_GET['period'] ?? 'day';
            $date_condition = "";
            switch ($period) {
                case 'week':
                    $date_condition = "YEARWEEK(data, 1) = YEARWEEK(CURDATE(), 1)";
                    break;
                case 'month':
                    $date_condition = "MONTH(data) = MONTH(CURDATE()) AND YEAR(data) = YEAR(CURDATE())";
                    break;
                default: // day
                    $date_condition = "DATE(data) = CURDATE()";
                    break;
            }
            
            $sql = "SELECT v.* FROM vendas v WHERE $date_condition ORDER BY data DESC";
            $stmt = $pdo->query($sql);
            echo json_encode($stmt->fetchAll());
        }
        break;

    case 'POST':
        if (isset($input['venda_id']) && isset($input['forma_pagamento'])) { // Registrar pagamento
            $stmt = $pdo->prepare("UPDATE vendas SET forma_pagamento = ?, status = 'Pago' WHERE id = ?");
            $stmt->execute([$input['forma_pagamento'], $input['venda_id']]);
            echo json_encode(['message' => 'Pagamento registrado com sucesso!']);
        } else { // Nova venda
            $pdo->beginTransaction();
            try {
                $sql = "INSERT INTO vendas (mesa, observacao, total, status) VALUES (?, ?, ?, 'Finalizada')";
                $stmt = $pdo->prepare($sql);
                $stmt->execute([$input['mesa'], $input['observacao'], $input['total']]);
                $venda_id = $pdo->lastInsertId();

                foreach ($input['cart'] as $item) {
                    $sql_item = "INSERT INTO itens_venda (venda_id, produto_id, quantidade, preco_unitario) VALUES (?, ?, ?, ?)";
                    $stmt_item = $pdo->prepare($sql_item);
                    $stmt_item->execute([$venda_id, $item['id'], $item['qtd'], $item['preco']]);

                    if (!$item['is_kg']) {
                        $sql_stock = "UPDATE produtos SET estoque = estoque - ? WHERE id = ?";
                        $stmt_stock = $pdo->prepare($sql_stock);
                        $stmt_stock->execute([$item['qtd'], $item['id']]);
                    }
                }
                $pdo->commit();
                echo json_encode(['id' => $venda_id, 'message' => 'Venda realizada com sucesso!']);
            } catch (Exception $e) {
                $pdo->rollBack();
                http_response_code(500);
                echo json_encode(['error' => 'Falha ao salvar a venda: ' . $e->getMessage()]);
            }
        }
        break;
    
    case 'DELETE':
        $id = $_GET['id'];
        $stmt = $pdo->prepare("DELETE FROM vendas WHERE id = ?");
        $stmt->execute([$id]);
        echo json_encode(['message' => 'Venda excluída com sucesso!']);
        break;
}