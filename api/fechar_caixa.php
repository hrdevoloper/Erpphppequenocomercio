<?php
// api/fechar_caixa.php
require 'db.php';

$output = [];
$today = date('Y-m-d');

// Vendas pagas hoje
$output['vendas_hoje'] = $pdo->query("
    SELECT forma_pagamento, COUNT(*) as quantidade, SUM(total) as total
    FROM vendas
    WHERE status = 'Pago' AND DATE(data) = '$today'
    GROUP BY forma_pagamento
")->fetchAll();

// Despesas pagas hoje
$output['despesas_hoje'] = $pdo->query("
    SELECT SUM(valor) as total FROM contas_a_pagar WHERE data_pagamento = '$today'
")->fetchColumn() ?: 0;

// Custo dos produtos vendidos hoje
$output['custo_produtos_hoje'] = $pdo->query("
    SELECT SUM(iv.quantidade * p.preco_custo)
    FROM itens_venda iv
    JOIN produtos p ON iv.produto_id = p.id
    JOIN vendas v ON iv.venda_id = v.id
    WHERE v.status = 'Pago' AND DATE(v.data) = '$today'
")->fetchColumn() ?: 0;

echo json_encode($output);