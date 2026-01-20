// assets/main.js - VERSÃO FINAL COM TRAVA DE SEGURANÇA E TODAS AS FUNCIONALIDADES

const API_URL = 'api/';

// =================================================================================
// FUNÇÃO DE SEGURANÇA - O "CADEADO"
// =================================================================================
function protegerPagina() {
    if (sessionStorage.getItem('usuarioLogado') === 'true') {
        return true;
    }

    const loginOverlay = document.getElementById('login-overlay');
    const mainContainer = document.querySelector('main.container');

    if (loginOverlay) {
        loginOverlay.style.display = 'flex';
    }
    
    if (mainContainer) {
        mainContainer.style.display = 'none';
    }

    const loginBtn = document.getElementById('login-btn');
    const usuarioInput = document.getElementById('login-usuario');
    const senhaInput = document.getElementById('login-senha');
    const errorMessage = document.getElementById('login-error-message');

    if (loginBtn && usuarioInput && senhaInput) {
        const handleLogin = () => {
            const usuarioCorreto = "admim";
            const senhaCorreta = "admin";

            if (usuarioInput.value.trim().toLowerCase() === usuarioCorreto && senhaInput.value === senhaCorreta) {
                sessionStorage.setItem('usuarioLogado', 'true');
                loginOverlay.style.display = 'none';
                if (mainContainer) mainContainer.style.display = 'block';
                window.location.reload(); 
            } else {
                errorMessage.textContent = "Usuário ou senha inválidos.";
                senhaInput.value = '';
            }
        };

        loginBtn.addEventListener('click', handleLogin);
        senhaInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                handleLogin();
            }
        });
    }

    return false;
}


// =================================================================================
// ROTEADOR E INICIALIZADOR PRINCIPAL
// =================================================================================
document.addEventListener('DOMContentLoaded', () => {
    // A trava de segurança só se aplica se o elemento de login existir na página.
    // Isso impede que ela seja ativada em páginas públicas como `cardapio.html`.
    if (document.getElementById('login-overlay')) {
        const acessoLiberado = protegerPagina();
        if (!acessoLiberado) {
            return;
        }
    }

    const path = window.location.pathname.split("/").pop() || 'index.html';
    const navLinks = document.querySelectorAll('#main-nav a');
    navLinks.forEach(link => {
        if (link.getAttribute('href') === path) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });

    switch (path) {
        case 'index.html': initPOSPage(); break;
        case 'products.html': initProductsPage(); break;
        case 'pedidos.html': initPedidosPage(); break;
        case 'cashier.html': initCashierPage(); break;
        case 'expenses.html': initExpensesPage(); break;
        case 'dashboard.html': initDashboardPage(); break;
    }
});

// Função utilitária para formatar moeda
const formatCurrency = (value) => {
    if (isNaN(parseFloat(value))) return 'R$ 0,00';
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
};

// =================================================================================
// PÁGINA: CENTRAL DE PEDIDOS
// =================================================================================
function initPedidosPage() {
    const orderQueueContainer = document.getElementById('order-queue');
    const orderDetailsContainer = document.getElementById('order-details-content');
    const notificationSound = document.getElementById('notification-sound');
    let currentOrders = [];
    let lastOrderId = 0;
    let selectedOrderId = null;

    const renderOrderQueue = () => {
        orderQueueContainer.innerHTML = currentOrders.length === 0 ? '<p class="empty-state">Nenhum pedido na fila.</p>' : '';
        currentOrders.forEach(order => {
            const orderCard = document.createElement('div');
            orderCard.className = `order-card status-${order.status.toLowerCase().replace(/ /g, '-')}`;
            orderCard.dataset.id = order.id;
            if(order.id == selectedOrderId) orderCard.classList.add('selected');
            orderCard.innerHTML = `<h4>Pedido #${order.id} <span>- ${order.nome_cliente}</span></h4><div class="order-card-footer"><span>${new Date(order.data_pedido).toLocaleTimeString('pt-BR', {hour: '2-digit', minute:'2-digit'})}</span><span class="total">${formatCurrency(order.total)}</span></div>`;
            orderQueueContainer.appendChild(orderCard);
        });
    };

    const renderOrderDetails = (order) => {
        selectedOrderId = order.id;
        const items = JSON.parse(order.itens_pedido);
        let itemsHtml = items.map(item => `<tr><td>${item.is_kg ? item.qtd.toFixed(3) + ' kg' : item.qtd + ' un'}</td><td>${item.nome}</td><td>${formatCurrency(item.preco * item.qtd)}</td></tr>`).join('');
        
        let statusButtonsHtml = '';
        if (order.status === 'Novo') {
            statusButtonsHtml = `<button class="btn btn-warning" data-status="Em Preparo">Iniciar Preparo</button>
                                  <button class="btn btn-danger" data-status="Cancelado">Cancelar</button>`;
        } else if (order.status === 'Em Preparo') {
            statusButtonsHtml = `<button class="btn" data-status="Saiu para Entrega">Saiu para Entrega</button>`;
        } else if (order.status === 'Saiu para Entrega') {
            statusButtonsHtml = `<button class="btn btn-success" data-action="finalize-order">Marcar como Finalizado</button>`;
        }

        orderDetailsContainer.innerHTML = `
            <div class="details-header"><h3>Pedido #${order.id}</h3><button class="btn" id="print-order-btn">Imprimir</button></div>
            <div class="customer-info"><p><strong>Cliente:</strong> ${order.nome_cliente}</p><p><strong>Contato:</strong> ${order.contato_cliente}</p><p><strong>Endereço:</strong> ${order.endereco_cliente}</p>${order.observacoes ? `<p><strong>Obs:</strong> ${order.observacoes}</p>` : ''}</div>
            <div class="item-list"><table><thead><tr><th>Qtd.</th><th>Produto</th><th>Total</th></tr></thead><tbody>${itemsHtml}</tbody></table></div>
            <div class="status-buttons">${statusButtonsHtml}</div>`;
    };

    const fetchAndRenderOrders = async () => {
        try {
            const response = await fetch(`${API_URL}pedidos.php`);
            if (!response.ok) throw new Error('Erro ao buscar pedidos');
            const orders = await response.json();
            if (orders.length > 0 && lastOrderId > 0 && orders[0].id > lastOrderId) {
                if(notificationSound) notificationSound.play().catch(e => console.warn("Interação do usuário é necessária para tocar som."));
            }
            if (orders.length > 0) { lastOrderId = orders[0].id; }
            currentOrders = orders;
            renderOrderQueue();
            if(selectedOrderId) {
                const selectedOrder = currentOrders.find(o => o.id == selectedOrderId);
                if (selectedOrder) {
                    renderOrderDetails(selectedOrder);
                } else {
                    orderDetailsContainer.innerHTML = '<div class="empty-state"><p>Selecione um pedido na fila para ver os detalhes.</p></div>';
                    selectedOrderId = null;
                }
            }
        } catch (error) { console.error(error); }
    };

    orderQueueContainer.addEventListener('click', (e) => {
        const card = e.target.closest('.order-card');
        if (!card) return;
        const orderId = parseInt(card.dataset.id);
        const order = currentOrders.find(o => o.id === orderId);
        if (order) {
            document.querySelectorAll('.order-card').forEach(c => c.classList.remove('selected'));
            card.classList.add('selected');
            renderOrderDetails(order);
        }
    });

    orderDetailsContainer.addEventListener('click', async (e) => {
        const button = e.target.closest('button');
        if (!button || !selectedOrderId) return;
        const action = button.dataset.action;
        const newStatus = button.dataset.status;

        if (action === 'finalize-order') {
            if (confirm(`Isso enviará o Pedido #${selectedOrderId} para o Caixa para registro de pagamento. Deseja continuar?`)) {
                try {
                    const response = await fetch(`${API_URL}finalizar_pedido.php`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ pedido_id: selectedOrderId })
                    });
                    const result = await response.json();
                    if (!response.ok) throw new Error(result.error);
                    alert(result.message);
                    selectedOrderId = null;
                    orderDetailsContainer.innerHTML = '<div class="empty-state"><p>Selecione um pedido na fila para ver os detalhes.</p></div>';
                    fetchAndRenderOrders();
                } catch (error) {
                    alert(`Erro ao finalizar pedido: ${error.message}`);
                }
            }
        } else if (newStatus) {
            if (confirm(`Tem certeza que deseja alterar o status do pedido #${selectedOrderId} para "${newStatus}"?`)) {
                try {
                    await fetch(`${API_URL}pedidos.php?id=${selectedOrderId}`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ status: newStatus })
                    });
                    fetchAndRenderOrders();
                } catch (error) {
                    alert('Erro ao atualizar o status do pedido.');
                }
            }
        }

        if (button.id === 'print-order-btn') {
            const orderToPrint = currentOrders.find(o => o.id == selectedOrderId);
            if (orderToPrint) {
                printOrderComanda(orderToPrint);
            }
        }
    });

    fetchAndRenderOrders();
    setInterval(fetchAndRenderOrders, 30000);
}


// =================================================================================
// PÁGINA DE VENDAS (PDV)
// =================================================================================
function initPOSPage() {
    let products = [];
    let cart = [];
    const productTableBody = document.querySelector('#product-table tbody');
    const searchInput = document.getElementById('search-product');
    const finalizeBtn = document.getElementById('finalize-sale-btn');
    const cartTableBody = document.querySelector('#cart-table tbody');

    const fetchProducts = async () => {
        try {
            const response = await fetch(`${API_URL}produtos.php`);
            products = await response.json();
            renderProducts(products);
        } catch (error) {
            console.error('Erro ao buscar produtos:', error);
            alert('Não foi possível carregar os produtos.');
        }
    };

    const renderProducts = (productsToRender) => {
        productTableBody.innerHTML = '';
        productsToRender.forEach(p => {
            const tr = document.createElement('tr');
            tr.className = 'clickable';
            tr.dataset.id = p.id;
            tr.innerHTML = `<td>${p.nome}</td><td>${formatCurrency(p.preco_venda)}</td><td>${p.vendido_por_quilo ? 'KG' : p.estoque}</td>`;
            productTableBody.appendChild(tr);
        });
    };

    const addProductToCart = (productId) => {
        const product = products.find(p => p.id == productId);
        if (!product) return;
        const existingCartItem = cart.find(item => item.id == productId);
        let quantity = 1;
        if (product.vendido_por_quilo == 1) {
            const weight = prompt(`Digite o peso em gramas para "${product.nome}":`);
            if (!weight || isNaN(parseFloat(weight)) || parseFloat(weight) <= 0) return;
            quantity = parseFloat(weight) / 1000;
        } else {
            if (product.estoque <= 0 || (existingCartItem && existingCartItem.qtd >= product.estoque)) {
                alert('Estoque insuficiente!');
                return;
            }
        }
        if (existingCartItem && !product.vendido_por_quilo) {
            existingCartItem.qtd++;
        } else {
            const cartIndex = cart.findIndex(item => item.id == productId);
            const newItem = {
                id: product.id, nome: product.nome, preco: parseFloat(product.preco_venda),
                qtd: quantity, is_kg: !!product.vendido_por_quilo
            };
            if (cartIndex > -1) cart[cartIndex] = newItem;
            else cart.push(newItem);
        }
        renderCart();
    };

    const renderCart = () => {
        cartTableBody.innerHTML = '';
        let total = 0;
        cart.forEach((item, index) => {
            const itemTotal = item.qtd * item.preco;
            total += itemTotal;
            const tr = document.createElement('tr');
            tr.innerHTML = `<td>${item.nome}</td><td>${item.is_kg ? item.qtd.toFixed(3) + ' kg' : item.qtd}</td><td>${formatCurrency(item.preco)}</td><td>${formatCurrency(itemTotal)}</td><td><button class="btn btn-danger btn-icon" data-index="${index}">X</button></td>`;
            cartTableBody.appendChild(tr);
        });
        document.getElementById('cart-total').textContent = `Total: ${formatCurrency(total)}`;
    };

    const finalizeSale = async () => {
        if (cart.length === 0) return alert('O carrinho está vazio!');
        const saleData = {
            mesa: document.getElementById('order-mesa').value || 'Balcão',
            observacao: document.getElementById('order-obs').value,
            total: cart.reduce((sum, item) => sum + (item.qtd * item.preco), 0),
            cart: cart
        };
        try {
            const response = await fetch(`${API_URL}vendas.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(saleData)
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.error || 'Erro desconhecido no servidor.');
            alert(`Venda #${result.id} finalizada!`);
            const saleDetailsResponse = await fetch(`${API_URL}vendas.php?id=${result.id}`);
            const saleDetails = await saleDetailsResponse.json();
            printReceipt({ ...saleData, id: result.id, items: saleDetails, data: new Date().toISOString() });
            cart = [];
            renderCart();
            document.getElementById('order-mesa').value = '';
            document.getElementById('order-obs').value = '';
            fetchProducts();
        } catch (error) {
            alert(`Erro ao finalizar venda: ${error.message}`);
        }
    };
    
    searchInput.addEventListener('input', () => {
        const term = searchInput.value.toLowerCase();
        renderProducts(products.filter(p => p.nome.toLowerCase().includes(term)));
    });
    productTableBody.addEventListener('click', e => {
        const row = e.target.closest('tr');
        if (row && row.dataset.id) addProductToCart(row.dataset.id);
    });
    cartTableBody.addEventListener('click', e => {
        if (e.target.classList.contains('btn-danger')) {
            cart.splice(e.target.dataset.index, 1);
            renderCart();
        }
    });
    finalizeBtn.addEventListener('click', finalizeSale);
    fetchProducts();
}


// =================================================================================
// PÁGINA DE PRODUTOS (CRUD COM IMAGENS E CSV)
// =================================================================================
function initProductsPage() {
    const tableBody = document.querySelector('#products-crud-table tbody');
    const modal = document.getElementById('product-modal');
    const form = document.getElementById('product-form');
    const modalTitle = document.getElementById('modal-title');
    const searchInput = document.getElementById('search-products-input');
    let allProducts = [];

    const renderProducts = (productsToRender) => {
        tableBody.innerHTML = '';
        productsToRender.forEach(p => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><img src="${p.imagem_url || 'assets/placeholder.png'}" alt="${p.nome}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 4px;"></td>
                <td>${p.nome}</td>
                <td>${p.categoria || 'N/A'}</td>
                <td>${formatCurrency(p.preco_venda)}</td>
                <td>${p.vendido_por_quilo == 1 ? '---' : p.estoque}</td>
                <td><span class="status-${p.mostrar_na_loja == 1 ? 'pago' : 'pendente'}">${p.mostrar_na_loja == 1 ? 'Sim' : 'Não'}</span></td>
                <td class="actions">
                    <button class="btn btn-warning btn-icon" data-id="${p.id}" data-action="edit">✏️</button>
                    <button class="btn btn-danger btn-icon" data-id="${p.id}" data-action="delete">🗑️</button>
                </td>
            `;
            tableBody.appendChild(tr);
        });
    };
    
    const fetchAndRenderProducts = async () => {
        const response = await fetch(`${API_URL}produtos.php`);
        allProducts = await response.json();
        renderProducts(allProducts);
    };
    
    if (searchInput) {
        searchInput.addEventListener('input', () => {
            const searchTerm = searchInput.value.toLowerCase();
            const filteredProducts = allProducts.filter(product => 
                product.nome.toLowerCase().includes(searchTerm)
            );
            renderProducts(filteredProducts);
        });
    }

    const openModal = (product = null) => {
        form.reset();
        const preview = document.getElementById('product-image-preview');
        preview.style.display = 'none';
        document.getElementById('product-id').value = '';

        if (product) {
            modalTitle.textContent = 'Editar Produto';
            document.getElementById('product-id').value = product.id;
            document.getElementById('product-nome').value = product.nome;
            document.getElementById('product-categoria').value = product.categoria;
            document.getElementById('product-preco_custo').value = product.preco_custo;
            document.getElementById('product-preco_venda').value = product.preco_venda;
            document.getElementById('product-estoque').value = product.estoque;
            document.getElementById('product-vendido_por_quilo').checked = product.vendido_por_quilo == 1;
            document.getElementById('imagem_url_existente').value = product.imagem_url || '';
            document.getElementById('mostrar_na_loja').checked = product.mostrar_na_loja == 1;
            if (product.imagem_url) {
                preview.src = product.imagem_url;
                preview.style.display = 'block';
            }
        } else {
            modalTitle.textContent = 'Adicionar Produto';
            document.getElementById('mostrar_na_loja').checked = true;
        }
        modal.style.display = 'flex';
    };
    
    const closeModal = () => modal.style.display = 'none';

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData();
        formData.append('id', document.getElementById('product-id').value);
        formData.append('nome', document.getElementById('product-nome').value);
        formData.append('categoria', document.getElementById('product-categoria').value);
        formData.append('preco_custo', parseFloat(document.getElementById('product-preco_custo').value || 0));
        formData.append('preco_venda', parseFloat(document.getElementById('product-preco_venda').value));
        formData.append('estoque', parseInt(document.getElementById('product-estoque').value || 0));
        formData.append('vendido_por_quilo', document.getElementById('product-vendido_por_quilo').checked ? '1' : '0');
        formData.append('mostrar_na_loja', document.getElementById('mostrar_na_loja').checked ? '1' : '0');
        formData.append('imagem_url_existente', document.getElementById('imagem_url_existente').value);
        const imagemInput = document.getElementById('product-imagem');
        if (imagemInput.files[0]) {
            formData.append('imagem', imagemInput.files[0]);
        }
        await fetch(`${API_URL}produtos.php`, { method: 'POST', body: formData });
        closeModal();
        fetchAndRenderProducts();
    });

    tableBody.addEventListener('click', async (e) => {
        const button = e.target.closest('button');
        if (!button) return;
        const action = button.dataset.action;
        const id = button.dataset.id;
        if (action === 'edit') {
            openModal(allProducts.find(p => p.id == id));
        }
        if (action === 'delete') {
            if (!confirm('Tem certeza que deseja excluir este produto?')) return;
            await fetch(`${API_URL}produtos.php?id=${id}`, { method: 'DELETE' });
            fetchAndRenderProducts();
        }
    });

    document.getElementById('add-product-btn').addEventListener('click', () => openModal());
    document.getElementById('cancel-btn').addEventListener('click', closeModal);
    
    const exportCsvBtn = document.getElementById('export-csv-btn');
    const importCsvBtn = document.getElementById('import-csv-btn');
    const csvFileInput = document.getElementById('csv-file-input');

    exportCsvBtn.addEventListener('click', () => {
        window.location.href = `${API_URL}produtos.php?action=export_csv`;
    });
    importCsvBtn.addEventListener('click', () => {
        csvFileInput.click();
    });
    csvFileInput.addEventListener('change', async (event) => {
        const file = event.target.files[0];
        if (!file) return;
        const formData = new FormData();
        formData.append('csv_file', file);
        try {
            const response = await fetch(`${API_URL}produtos.php`, {
                method: 'POST',
                body: formData
            });
            const result = await response.json();
            alert(result.message);
            fetchAndRenderProducts();
        } catch (error) {
            alert('Ocorreu um erro ao importar o arquivo.');
        } finally {
            csvFileInput.value = '';
        }
    });

    fetchAndRenderProducts();
}

// =================================================================================
// PÁGINA DO CAIXA
// =================================================================================
function initCashierPage() {
    const tableBody = document.querySelector('#sales-table tbody');
    const tabs = document.querySelector('.tabs');
    const totalPaidLabel = document.getElementById('total-paid-label');
    const paymentModal = document.getElementById('payment-modal');
    let currentPeriod = 'day';
    let currentSaleId = null;
    let salesData = [];

    const fetchAndRenderSales = async (period) => {
        currentPeriod = period;
        const response = await fetch(`${API_URL}vendas.php?period=${period}`);
        salesData = await response.json();
        tableBody.innerHTML = '';
        let totalPaid = 0;
        salesData.forEach(s => {
            if (s.status === 'Pago') totalPaid += parseFloat(s.total);
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${s.id}</td>
                <td>${s.mesa}</td>
                <td>${formatCurrency(s.total)}</td>
                <td>${s.forma_pagamento || '---'}</td>
                <td class="status-${s.status.toLowerCase()}">${s.status}</td>
                <td>${new Date(s.data).toLocaleString('pt-BR')}</td>
                <td class="actions">
                    ${s.status !== 'Pago' ? `<button class="btn btn-success btn-icon" data-id="${s.id}" data-total="${s.total}" data-action="pay">💲</button>` : ''}
                    <button class="btn btn-warning btn-icon" data-id="${s.id}" data-action="reprint">🧾</button>
                    <button class="btn btn-icon" data-id="${s.id}" data-action="print_nota">📄</button>
                    <button class="btn btn-danger btn-icon" data-id="${s.id}" data-action="delete">🗑️</button>
                </td>
            `;
            tableBody.appendChild(tr);
        });
        totalPaidLabel.textContent = formatCurrency(totalPaid);
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.toggle('active', btn.dataset.period === period));
    };

    tabs.addEventListener('click', e => {
        const tab = e.target.closest('.tab-btn');
        if (tab) fetchAndRenderSales(tab.dataset.period);
    });

    tableBody.addEventListener('click', async e => {
        const button = e.target.closest('button');
        if (!button) return;
        const action = button.dataset.action;
        const id = button.dataset.id;
        if (!action) return;

        if (action === 'delete') {
            if (confirm(`Excluir a venda #${id}?`)) {
                await fetch(`${API_URL}vendas.php?id=${id}`, { method: 'DELETE' });
                fetchAndRenderSales(currentPeriod);
            }
        } else if (action === 'pay') {
            currentSaleId = id;
            if(paymentModal) {
                document.getElementById('payment-sale-id').textContent = id;
                document.getElementById('payment-sale-total').textContent = formatCurrency(button.dataset.total);
                paymentModal.style.display = 'flex';
            }
        } else if (action === 'reprint') {
            const saleHeader = salesData.find(s => s.id == id);
            if (!saleHeader) return alert('Venda não encontrada para reimpressão.');
            const saleDetailsResponse = await fetch(`${API_URL}vendas.php?id=${id}`);
            const saleDetails = await saleDetailsResponse.json();
            printReceipt({ ...saleHeader, items: saleDetails, isReprint: true });
        } else if (action === 'print_nota') {
            const saleHeader = salesData.find(s => s.id == id);
            if (!saleHeader) return alert('Venda não encontrada para impressão.');
            const saleDetailsResponse = await fetch(`${API_URL}vendas.php?id=${id}`);
            const saleDetails = await saleDetailsResponse.json();
            const fullSaleData = { ...saleHeader, items: saleDetails };
            printNotaFiscal(fullSaleData);
        }
    });

    if (paymentModal) {
        paymentModal.addEventListener('click', async e => {
            const button = e.target.closest('button');
            if (button && button.dataset.method) {
                await fetch(`${API_URL}vendas.php`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ venda_id: currentSaleId, forma_pagamento: button.dataset.method })
                });
                paymentModal.style.display = 'none';
                fetchAndRenderSales(currentPeriod);
            }
            if (button && button.id === 'cancel-payment-btn') {
                paymentModal.style.display = 'none';
            }
        });
    }
    
    const closeCashierBtn = document.getElementById('close-cashier-btn');
    if (closeCashierBtn) {
        closeCashierBtn.addEventListener('click', async () => {
            const response = await fetch(`${API_URL}fechar_caixa.php`);
            const data = await response.json();
            let report = `RELATÓRIO DE FECHAMENTO DE CAIXA\n`;
            report += `Data: ${new Date().toLocaleDateString('pt-BR')}\n`;
            report += "========================================\n\n";
            let totalSales = 0;
            report += "VENDAS POR FORMA DE PAGAMENTO:\n";
            if (data.vendas_hoje && data.vendas_hoje.length > 0) {
                data.vendas_hoje.forEach(v => {
                    report += `- ${v.forma_pagamento}: ${formatCurrency(v.total)} (${v.quantidade} vendas)\n`;
                    totalSales += parseFloat(v.total);
                });
            } else {
                report += "- Nenhuma venda registrada hoje.\n";
            }
            report += `\n(+) TOTAL BRUTO VENDIDO: ${formatCurrency(totalSales)}\n`;
            report += `(-) CUSTO PRODUTOS: ${formatCurrency(data.custo_produtos_hoje)}\n`;
            report += `(-) DESPESAS PAGAS: ${formatCurrency(data.despesas_hoje)}\n`;
            report += "----------------------------------------\n";
            const netProfit = totalSales - data.custo_produtos_hoje - data.despesas_hoje;
            report += `(=) LUCRO LÍQUIDO DO DIA: ${formatCurrency(netProfit)}\n`;
            alert(report);
        });
    }

    fetchAndRenderSales('day');
}

// =================================================================================
// PÁGINA DE DESPESAS
// =================================================================================
function initExpensesPage() {
    const tableBody = document.querySelector('#expenses-table tbody');
    const modal = document.getElementById('expense-modal');
    const form = document.getElementById('expense-form');
    const modalTitle = document.getElementById('expense-modal-title');

    const fetchAndRenderExpenses = async () => {
        const response = await fetch(`${API_URL}despesas.php`);
        const expenses = await response.json();
        tableBody.innerHTML = '';
        expenses.forEach(ex => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${ex.descricao}</td>
                <td>${formatCurrency(ex.valor)}</td>
                <td>${new Date(ex.data_vencimento + 'T00:00:00-03:00').toLocaleDateString('pt-BR')}</td>
                <td>${ex.data_pagamento ? new Date(ex.data_pagamento + 'T00:00:00-03:00').toLocaleDateString('pt-BR') : '---'}</td>
                <td class="status-${ex.status.toLowerCase()}">${ex.status}</td>
                <td class="actions">
                    ${ex.status !== 'Pago' ? `<button class="btn btn-success btn-icon" data-id="${ex.id}" data-action="pay">✔️</button>` : ''}
                    <button class="btn btn-warning btn-icon" data-id="${ex.id}" data-action="edit">✏️</button>
                    <button class="btn btn-danger btn-icon" data-id="${ex.id}" data-action="delete">🗑️</button>
                </td>
            `;
            tableBody.appendChild(tr);
        });
    };

    const openModal = (expense = null) => {
        form.reset();
        document.getElementById('expense-id').value = '';
        if (expense) {
            modalTitle.textContent = 'Editar Despesa';
            document.getElementById('expense-id').value = expense.id;
            document.getElementById('expense-descricao').value = expense.descricao;
            document.getElementById('expense-valor').value = expense.valor;
            document.getElementById('expense-data_vencimento').value = expense.data_vencimento;
        } else {
            modalTitle.textContent = 'Adicionar Despesa';
        }
        modal.style.display = 'flex';
    };

    const closeModal = () => modal.style.display = 'none';

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = document.getElementById('expense-id').value;
        const data = {
            id,
            descricao: document.getElementById('expense-descricao').value,
            valor: parseFloat(document.getElementById('expense-valor').value),
            data_vencimento: document.getElementById('expense-data_vencimento').value
        };
        await fetch(`${API_URL}despesas.php`, {
            method: id ? 'PUT' : 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        closeModal();
        fetchAndRenderExpenses();
    });

    tableBody.addEventListener('click', async e => {
        const button = e.target.closest('button');
        if (!button) return;
        const action = button.dataset.action;
        const id = button.dataset.id;

        if (action === 'edit') {
            const response = await fetch(`${API_URL}despesas.php`);
            const expenses = await response.json();
            openModal(expenses.find(ex => ex.id == id));
        }
        if (action === 'delete') {
            if (!confirm('Tem certeza que deseja excluir esta despesa?')) return;
            await fetch(`${API_URL}despesas.php?id=${id}`, { method: 'DELETE' });
            fetchAndRenderExpenses();
        }
        if (action === 'pay') {
            if (!confirm('Marcar esta despesa como paga hoje?')) return;
            await fetch(`${API_URL}despesas.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id, action: 'pay' })
            });
            fetchAndRenderExpenses();
        }
    });

    document.getElementById('add-expense-btn').addEventListener('click', () => openModal());
    document.getElementById('expense-cancel-btn').addEventListener('click', closeModal);
    fetchAndRenderExpenses();
}

// =================================================================================
// PÁGINA DO DASHBOARD
// =================================================================================
async function initDashboardPage() {
    let topProductsChart, monthlyGrowthChart;

    const renderCharts = (data) => {
        if (!data || !data.kpis) {
            console.error("Dados do dashboard inválidos recebidos da API.");
            return;
        }
        const kpis = data.kpis;
        const faturamento = parseFloat(kpis.faturamento_bruto || 0);
        const custo = parseFloat(kpis.custo_produtos || 0);
        const despesas = parseFloat(kpis.despesas_totais || 0);
        document.getElementById('kpi-faturamento').textContent = formatCurrency(faturamento);
        document.getElementById('kpi-lucro').textContent = formatCurrency(faturamento - custo - despesas);
        document.getElementById('kpi-ticket').textContent = formatCurrency(kpis.ticket_medio || 0);

        const topProductsCtx = document.getElementById('top-products-chart').getContext('2d');
        if (topProductsChart) topProductsChart.destroy();
        topProductsChart = new Chart(topProductsCtx, {
            type: 'bar',
            data: {
                labels: data.top_produtos_faturamento.map(p => p.nome),
                datasets: [{ label: 'Faturamento', data: data.top_produtos_faturamento.map(p => p.total), backgroundColor: 'rgba(52, 152, 219, 0.8)' }]
            },
            options: { indexAxis: 'y' }
        });

        const monthlyGrowthCtx = document.getElementById('monthly-growth-chart').getContext('2d');
        if (monthlyGrowthChart) monthlyGrowthChart.destroy();
        monthlyGrowthChart = new Chart(monthlyGrowthCtx, {
            type: 'line',
            data: {
                labels: data.crescimento_mensal.map(m => m.mes),
                datasets: [{
                    label: 'Faturamento Mensal',
                    data: data.crescimento_mensal.map(m => m.faturamento),
                    borderColor: 'rgba(39, 174, 96, 1)',
                    backgroundColor: 'rgba(39, 174, 96, 0.2)',
                    fill: true,
                    tension: 0.1
                }]
            }
        });
    };
    
    const response = await fetch(`${API_URL}dashboard.php`);
    const data = await response.json();
    if(data) renderCharts(data);
}

// =================================================================================
// FUNÇÕES DE IMPRESSÃO
// =================================================================================
function printNotaFiscal(saleData) {
    sessionStorage.setItem('notaFiscalData', JSON.stringify(saleData));
    window.open('nota_fiscal.html', '_blank');
}

function printReceipt(saleData) {
    const printWindow = window.open('print_receipt.html', '_blank', 'width=300,height=500');
    printWindow.onload = () => {
        const doc = printWindow.document;
        let content = `
        <div style="font-weight: bold; font-size: 18px;">
            <div class="center header" style="font-size: 22px; font-weight: bold;"></div>
            <div class="center header">COMPROVANTE DE VENDA</div>
            ${saleData.isReprint ? '<div class="center">(REIMPRESSÃO)</div>' : ''}
            <hr>
            <p>Venda ID: #${saleData.id}</p>
            <p>Data: ${new Date(saleData.data).toLocaleString('pt-BR')}</p>
            <p>Cliente: ${saleData.mesa}</p>
            <hr>
            <table>
                <thead><tr><th>Item</th><th>Total</th></tr></thead>
                <tbody>`;
        
        if (saleData.items && Array.isArray(saleData.items)) {
            saleData.items.forEach(item => {
                const qty = item.vendido_por_quilo == 1 ? `${(item.quantidade*1000).toFixed(0)}g` : `${parseInt(item.quantidade)}x`;
                const total = parseFloat(item.quantidade) * parseFloat(item.preco_unitario);
                content += `<tr class="item-row">
                    <td>${qty} ${item.produto_nome}</td>
                    <td>${formatCurrency(total)}</td>
                </tr>`;
            });
        }

        content += `</tbody></table>
            <hr>
            <table>
                <tr class="total-row"><td>TOTAL</td><td>${formatCurrency(saleData.total)}</td></tr>
            </table>
            <hr>
            <div class="center footer">Obrigado pela preferência!</div>
        </div>`;
        
        doc.getElementById('receipt-content').innerHTML = content;
        printWindow.print();
        setTimeout(() => printWindow.close(), 500);
    };
}

function printOrderComanda(order) {
    const printWindow = window.open('print_receipt.html', '_blank', 'width=300,height=500');
    
    printWindow.onload = () => {
        const doc = printWindow.document;
        const items = JSON.parse(order.itens_pedido);
        
        let content = `
        <div style="font-weight: bold; font-size: 18px;">
            <div class="center header" style="font-size: 22px; font-weight: bold;"></div>
            <div class="center header">COMANDA DE PRODUÇÃO</div>
            <hr>
            <p>Pedido ID: #${order.id}</p>
            <p>Data: ${new Date(order.data_pedido).toLocaleString('pt-BR')}</p>
            <hr>
            <p>Cliente: ${order.nome_cliente}</p>
            <p>Contato: ${order.contato_cliente}</p>
            <p>Endereço: ${order.endereco_cliente}</p>
            <hr>
            <table>
                <thead>
                    <tr>
                        <th style="text-align: left;">Qtd</th>
                        <th style="text-align: left;">Produto</th>
                    </tr>
                </thead>
                <tbody>`;

        items.forEach(item => {
            const qty = item.is_kg ? `${(item.qtd * 1000).toFixed(0)}g` : `${parseInt(item.qtd)}x`;
            content += `<tr>
                <td>${qty}</td>
                <td>${item.nome}</td>
            </tr>`;
        });

        content += `</tbody>
            </table>
            <hr>
            <p>Total do Pedido: ${formatCurrency(order.total)}</p>`;

        if (order.observacoes) {
            content += `<hr>
            <p>OBSERVAÇÕES:</p>
            <p>${order.observacoes}</p>`;
        }

        content += `<hr>
        </div>`;
        
        doc.getElementById('receipt-content').innerHTML = content;
        printWindow.print();
        setTimeout(() => printWindow.close(), 500);
    };
}
