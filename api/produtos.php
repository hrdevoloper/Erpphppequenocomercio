<?php
// api/produtos.php - VERSÃO COMPLETA E CORRIGIDA
require 'db.php';
// Se for reativar o login, descomente as 2 linhas abaixo
// require 'auth_check.php'; 
// require_auth('gerente');

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        if (isset($_GET['action']) && $_GET['action'] == 'export_csv') {
            header('Content-Type: text/csv; charset=utf-8');
            header('Content-Disposition: attachment; filename=produtos-' . date('Y-m-d') . '.csv');
            $output = fopen('php://output', 'w');
            fputcsv($output, ['id', 'nome', 'categoria', 'preco_custo', 'preco_venda', 'estoque', 'vendido_por_quilo', 'imagem_url', 'mostrar_na_loja']);
            
            $stmt = $pdo->query("SELECT id, nome, categoria, preco_custo, preco_venda, estoque, vendido_por_quilo, imagem_url, mostrar_na_loja FROM produtos ORDER BY id");
            while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
                fputcsv($output, $row);
            }
            exit;
        } 
        
        if (isset($_GET['context']) && $_GET['context'] == 'loja') {
            $stmt = $pdo->query("SELECT * FROM produtos WHERE mostrar_na_loja = 1 ORDER BY nome");
        } else {
            $stmt = $pdo->query("SELECT * FROM produtos ORDER BY nome");
        }
        echo json_encode($stmt->fetchAll());
        break;

    case 'POST':
        // Lógica de Importação de CSV
        if (isset($_FILES['csv_file'])) {
            $csvFile = $_FILES['csv_file']['tmp_name'];
            if (($file_handle = fopen($csvFile, 'r')) !== FALSE) {
                fgetcsv($file_handle); // Pula o cabeçalho
                
                $pdo->beginTransaction();
                $stmt = $pdo->prepare(
                    "INSERT INTO produtos (id, nome, categoria, preco_custo, preco_venda, estoque, vendido_por_quilo, imagem_url, mostrar_na_loja) 
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                     ON DUPLICATE KEY UPDATE 
                     nome=VALUES(nome), categoria=VALUES(categoria), preco_custo=VALUES(preco_custo), preco_venda=VALUES(preco_venda), estoque=VALUES(estoque), vendido_por_quilo=VALUES(vendido_por_quilo), imagem_url=VALUES(imagem_url), mostrar_na_loja=VALUES(mostrar_na_loja)"
                );
                
                $count = 0;
                while (($data = fgetcsv($file_handle, 1000, ",")) !== FALSE) {
                    if (count($data) >= 8) { // Garante que a linha tem colunas suficientes
                        $stmt->execute($data);
                        $count++;
                    }
                }
                $pdo->commit();
                fclose($file_handle);
                echo json_encode(['message' => "$count produtos importados/atualizados com sucesso!"]);
            } else {
                 http_response_code(500);
                 echo json_encode(['error' => 'Não foi possível abrir o arquivo CSV.']);
            }
            exit;
        }

        // Lógica de Adicionar/Editar Produto com Imagem
        $id = !empty($_POST['id']) ? $_POST['id'] : null;
        $imagem_url = $_POST['imagem_url_existente'] ?? null;

        if (isset($_FILES['imagem']) && $_FILES['imagem']['error'] == 0) {
            $target_dir = "../uploads/";
            $filename = uniqid('prod_') . '-' . basename($_FILES["imagem"]["name"]);
            $target_file = $target_dir . $filename;
            
            if (move_uploaded_file($_FILES["imagem"]["tmp_name"], $target_file)) {
                $imagem_url = 'uploads/' . $filename;
            }
        }

        $vendido_por_quilo = isset($_POST['vendido_por_quilo']) && $_POST['vendido_por_quilo'] == '1' ? 1 : 0;
        $mostrar_na_loja = isset($_POST['mostrar_na_loja']) && $_POST['mostrar_na_loja'] == '1' ? 1 : 0;

        if ($id) { // Editar Produto
            $sql = "UPDATE produtos SET nome=?, categoria=?, preco_custo=?, preco_venda=?, estoque=?, vendido_por_quilo=?, imagem_url=?, mostrar_na_loja=? WHERE id=?";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([
                $_POST['nome'], $_POST['categoria'] ?? null, $_POST['preco_custo'] ?? 0, $_POST['preco_venda'], 
                $_POST['estoque'], $vendido_por_quilo, $imagem_url, $mostrar_na_loja, $id
            ]);
            echo json_encode(['message' => 'Produto atualizado com sucesso!']);
        } else { // Adicionar Novo Produto
            $sql = "INSERT INTO produtos (nome, categoria, preco_custo, preco_venda, estoque, vendido_por_quilo, imagem_url, mostrar_na_loja) VALUES (?, ?, ?, ?, ?, ?, ?, ?)";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([
                $_POST['nome'], $_POST['categoria'] ?? null, $_POST['preco_custo'] ?? 0, $_POST['preco_venda'], 
                $_POST['estoque'], $vendido_por_quilo, $imagem_url, $mostrar_na_loja
            ]);
            echo json_encode(['id' => $pdo->lastInsertId(), 'message' => 'Produto adicionado com sucesso!']);
        }
        break;

    case 'DELETE':
        $id = $_GET['id'];
        $stmt = $pdo->prepare("SELECT imagem_url FROM produtos WHERE id = ?");
        $stmt->execute([$id]);
        $produto = $stmt->fetch();

        if ($produto && !empty($produto['imagem_url'])) {
            $filepath = '../' . $produto['imagem_url'];
            if (file_exists($filepath)) {
                unlink($filepath); 
            }
        }

        $stmt_delete = $pdo->prepare("DELETE FROM produtos WHERE id=?");
        $stmt_delete->execute([$id]);
        echo json_encode(['message' => 'Produto excluído com sucesso!']);
        break;
}