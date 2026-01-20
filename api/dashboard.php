

<?php
// api/dashboard.php
require 'db.php';

$output = [];

// KPIs
$output['kpis'] = $pdo->query("
    SELECT
        (SELECT SUM(total) FROM vendas WHERE status = 'Pago') as faturamento_bruto,
        (SELECT SUM(valor) FROM contas_a_pagar WHERE status = 'Pago') as despesas_totais,
        (SELECT AVG(total) FROM vendas WHERE status = 'Pago') as ticket_medio,
        (SELECT SUM(iv.quantidade * p.preco_custo) 
         FROM itens_venda iv 
         JOIN produtos p ON iv.produto_id = p.id 
         JOIN vendas v ON iv.venda_id = v.id 
         WHERE v.status = 'Pago') as custo_produtos
")->fetch();

// Top 5 produtos por faturamento
$output['top_produtos_faturamento'] = $pdo->query("
    SELECT p.nome, SUM(iv.quantidade * iv.preco_unitario) as total
    FROM itens_venda iv
    JOIN produtos p ON iv.produto_id = p.id
    GROUP BY p.id
    ORDER BY total DESC
    LIMIT 5
")->fetchAll();

// Crescimento mensal
$output['crescimento_mensal'] = $pdo->query("
    SELECT DATE_FORMAT(data, '%Y-%m') as mes, SUM(total) as faturamento
    FROM vendas
    WHERE status = 'Pago'
    GROUP BY mes
    ORDER BY mes
")->fetchAll();

echo json_encode($output);