// loja.js - VERSÃO FINAL CORRIGIDA

document.addEventListener('DOMContentLoaded', () => {
    const API_URL = 'api/';
    let products = [];
    let cart = [];

    const bairros = [
        { nome: "Águas Claras", taxa: 5.00 }, { nome: "Aparecida", taxa: 10.00 }, { nome: "Arranches Guimarães", taxa: 9.00 },
        { nome: "Balsa Nova", taxa: 50.00 }, { nome: "Balsa Nova Central", taxa: 20.00 }, { nome: "Bateias", taxa: 12.00 },
        { nome: "Bela Vista", taxa: 9.00 }, { nome: "Bom Jesus", taxa: 10.00 }, { nome: "Botiatuva", taxa: 9.00 },
        { nome: "Bugre", taxa: 9.00 }, { nome: "Campo do Meio", taxa: 9.00 }, { nome: "Centro", taxa: 7.00 },
        { nome: "Cercadinho", taxa: 12.00 }, { nome: "Colônia Balbino Cunha", taxa: 15.00 }, { nome: "Cristo Rei", taxa: 7.00 },
        { nome: "Esmeralda", taxa: 12.00 }, { nome: "Fazendinha", taxa: 15.00 }, { nome: "Felpudo", taxa: 6.00 },
        { nome: "Ferrari", taxa: 12.00 }, { nome: "Ferraria", taxa: 25.00 }, { nome: "Florestal", taxa: 11.00 },
        { nome: "Gorski", taxa: 12.00 }, { nome: "Guarani", taxa: 10.00 }, { nome: "Guaraituba", taxa: 13.00 },
        { nome: "Itaqui", taxa: 18.00 }, { nome: "Itaqui de Cima", taxa: 10.00 }, { nome: "Itaqui (região 2)", taxa: 10.00 },
        { nome: "Itaboa", taxa: 12.00 }, { nome: "Iuma", taxa: 9.00 }, { nome: "Jd. Acácias", taxa: 15.00 },
        { nome: "Jd. Alvorada", taxa: 12.00 }, { nome: "Jd. Américas", taxa: 12.00 }, { nome: "Jd. Boa Vista", taxa: 11.00 },
        { nome: "Jd. Breda", taxa: 8.00 }, { nome: "Jd. Busmayer", taxa: 12.00 }, { nome: "Jd. Carmela", taxa: 10.00 },
        { nome: "Jd. Céu Azul", taxa: 9.00 }, { nome: "Jd. das Palmeiras", taxa: 9.00 }, { nome: "Jd. Emília", taxa: 18.00 },
        { nome: "Jd. Florestal", taxa: 8.00 }, { nome: "Jd. Iara", taxa: 12.00 }, { nome: "Jd. Itz", taxa: 9.00 },
        { nome: "Jd. Meliane", taxa: 10.00 }, { nome: "Jd. Nossa Sra. do Perpetuo S", taxa: 12.00 }, { nome: "Jd. Paraíso Mineral", taxa: 12.00 },
        { nome: "Jd. Rivaem", taxa: 8.00 }, { nome: "Jd. Santa Luzia", taxa: 11.00 }, { nome: "Jd. São José", taxa: 10.00 },
        { nome: "Jd. Social", taxa: 8.00 }, { nome: "Jd. Tropical", taxa: 11.00 }, { nome: "Lot. Independência", taxa: 12.00 },
        { nome: "Lot. Ouro Verde", taxa: 11.00 }, { nome: "Lot. São Francisco de Assis", taxa: 11.00 }, { nome: "N. Sra do Carmo", taxa: 10.00 },
        { nome: "Nova Trento", taxa: 9.00 }, { nome: "Padre José de Anchieta", taxa: 12.00 }, { nome: "Popular Nova", taxa: 10.00 },
        { nome: "Popular Velha", taxa: 7.00 }, { nome: "Rondinha", taxa: 7.00 }, { nome: "Saad", taxa: 12.00 },
        { nome: "Salagadinho", taxa: 17.00 }, { nome: "Santa Nely", taxa: 8.00 }, { nome: "Santa Rita", taxa: 8.00 },
        { nome: "Santa Terezinha", taxa: 8.00 }, { nome: "São Caetano", taxa: 15.00 }, { nome: "São João", taxa: 7.00 },
        { nome: "São Marcos", taxa: 15.00 }, { nome: "São Vicente", taxa: 7.00 }, { nome: "Serradinha", taxa: 18.00 },
        { nome: "Três Rios", taxa: 25.00 }, { nome: "V. Andrade", taxa: 10.00 }, { nome: "V. Andressa Miranda", taxa: 10.00 },
        { nome: "V. Antonio Seguro", taxa: 25.00 }, { nome: "V. Bancária", taxa: 12.00 }, { nome: "V. Campesi", taxa: 8.00 },
        { nome: "V. Cilka", taxa: 12.00 }, { nome: "V. David Antonio", taxa: 5.00 }, { nome: "V. Dea", taxa: 12.00 },
        { nome: "V. do Ouro", taxa: 12.00 }, { nome: "V. Dom Pedro", taxa: 5.00 }, { nome: "V. dos Antares", taxa: 7.00 },
        { nome: "V. Elizabeth", taxa: 12.00 }, { nome: "V. Glória", taxa: 9.00 }, { nome: "V. Kuster", taxa: 10.00 },
        { nome: "V. Mariano Torres", taxa: 10.00 }, { nome: "V. Mathias Batista", taxa: 11.00 }, { nome: "V. Olímpica", taxa: 12.00 },
        { nome: "V. Operária", taxa: 12.00 }, { nome: "V. Pompéia", taxa: 12.00 }, { nome: "V. São Luiz", taxa: 12.00 },
        { nome: "V. Solene", taxa: 12.00 }, { nome: "V. Vaske", taxa: 7.00 }, { nome: "Vista Alegre", taxa: 9.00 }
    ];

    const menuCategoriesContainer = document.getElementById('menu-categories');
    const cartFab = document.getElementById('cart-fab');
    const cartItemCount = document.getElementById('cart-item-count');
    const cartModal = document.getElementById('cart-modal');
    const closeCartBtn = document.getElementById('close-cart-btn');
    const cartItemsContainer = document.getElementById('cart-items-loja');
    const cartSubtotalElement = document.getElementById('cart-subtotal');
    const cartDeliveryFeeElement = document.getElementById('cart-delivery-fee');
    const cartTotalElement = document.getElementById('cart-total-loja');
    const checkoutBtn = document.getElementById('checkout-btn');
    const checkoutModal = document.getElementById('checkout-modal');
    const checkoutForm = document.getElementById('checkout-form');
    const cancelCheckoutBtn = document.getElementById('cancel-checkout-btn');
    const bairroSelect = document.getElementById('endereco_bairro');

    const formatCurrency = (value) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

    const populateBairrosDropdown = () => {
        if (!bairroSelect) return;
        bairros.sort((a, b) => a.nome.localeCompare(b.nome));
        bairros.forEach(bairro => {
            const option = document.createElement('option');
            option.value = bairro.taxa;
            option.textContent = `${bairro.nome} - ${formatCurrency(bairro.taxa)}`;
            option.dataset.nome = bairro.nome;
            bairroSelect.appendChild(option);
        });
    };

    const saveCartToStorage = () => localStorage.setItem('lojaCart', JSON.stringify(cart));
    const loadCartFromStorage = () => {
        const savedCart = localStorage.getItem('lojaCart');
        if (savedCart) cart = JSON.parse(savedCart);
        renderCart();
    };

    const renderProducts = (productsToRender) => {
        if (!menuCategoriesContainer) return;
        menuCategoriesContainer.innerHTML = '';
        const groupedByCategory = productsToRender.reduce((acc, product) => {
            const category = product.categoria || 'Outros';
            if (!acc[category]) acc[category] = [];
            acc[category].push(product);
            return acc;
        }, {});
        for (const category in groupedByCategory) {
            const section = document.createElement('section');
            section.className = 'menu-category';
            let productsHtml = '';
            groupedByCategory[category].forEach(p => {
                if (p.estoque <= 0 && !p.vendido_por_quilo) return;
                productsHtml += `<div class="product-list-item" data-id="${p.id}"><div class="product-info"><h4>${p.nome}</h4><p class="product-price">${formatCurrency(p.preco_venda)}</p></div><img src="${p.imagem_url || 'assets/placeholder.png'}" alt="${p.nome}" class="product-image"></div>`;
            });
            if (productsHtml) {
                 section.innerHTML = `<h2>${category}</h2> <div class="products-list">${productsHtml}</div>`;
                 menuCategoriesContainer.appendChild(section);
            }
        }
    };

    const addProductToCart = (productId) => {
        const product = products.find(p => p.id == productId);
        if (!product) return;
        const existingItem = cart.find(item => item.id == productId);
        if (existingItem) {
            existingItem.qtd++;
        } else {
            cart.push({ id: product.id, nome: product.nome, preco: parseFloat(product.preco_venda), qtd: 1, is_kg: !!product.vendido_por_quilo });
        }
        saveCartToStorage();
        renderCart();
    };

    const updateTotals = () => {
        const subtotal = cart.reduce((sum, item) => sum + (item.qtd * item.preco), 0);
        const deliveryFee = bairroSelect ? parseFloat(bairroSelect.value) || 0 : 0;
        cartSubtotalElement.textContent = formatCurrency(subtotal);
        cartDeliveryFeeElement.textContent = bairroSelect && bairroSelect.value ? formatCurrency(deliveryFee) : "A calcular";
        cartTotalElement.textContent = formatCurrency(subtotal + deliveryFee);
    };

    const renderCart = () => {
        if (!cartItemsContainer) return;
        cartItemsContainer.innerHTML = cart.length === 0 ? '<p class="empty-state">Seu carrinho está vazio.</p>' : '';
        cart.forEach((item, index) => {
            const itemElement = document.createElement('div');
            itemElement.className = 'cart-item-ifood';
            itemElement.innerHTML = `<span class="item-qty">${item.qtd}x</span><span class="item-name">${item.nome}</span><span class="item-total">${formatCurrency(item.qtd * item.preco)}</span><button class="remove-item-btn" data-index="${index}">&times;</button>`;
            cartItemsContainer.appendChild(itemElement);
        });
        updateTotals();
        if (cart.length > 0) {
            cartFab.style.display = 'flex';
            cartItemCount.textContent = cart.reduce((sum, item) => sum + item.qtd, 0);
        } else {
            cartFab.style.display = 'none';
            cartModal.style.display = 'none';
        }
    };

    if (bairroSelect) bairroSelect.addEventListener('change', updateTotals);
    if (menuCategoriesContainer) menuCategoriesContainer.addEventListener('click', e => {
        const productItem = e.target.closest('.product-list-item');
        if (productItem) addProductToCart(productItem.dataset.id);
    });
    if (cartItemsContainer) cartItemsContainer.addEventListener('click', e => {
        if (e.target.classList.contains('remove-item-btn')) {
            cart.splice(e.target.dataset.index, 1);
            saveCartToStorage();
            renderCart();
        }
    });
    if (cartFab) cartFab.addEventListener('click', () => cartModal.style.display = 'flex');
    if (closeCartBtn) closeCartBtn.addEventListener('click', () => cartModal.style.display = 'none');
    if (checkoutBtn) checkoutBtn.addEventListener('click', () => {
        cartModal.style.display = 'none';
        checkoutModal.style.display = 'flex';
    });
    if (cancelCheckoutBtn) cancelCheckoutBtn.addEventListener('click', () => {
        checkoutModal.style.display = 'none';
        cartModal.style.display = 'flex';
    });
    if (checkoutForm) checkoutForm.addEventListener('submit', async e => {
        e.preventDefault();
        const subtotal = cart.reduce((sum, item) => sum + (item.qtd * item.preco), 0);
        const taxaEntrega = parseFloat(bairroSelect.value);
        if (isNaN(taxaEntrega) || !bairroSelect.value) {
            alert("Por favor, selecione um bairro para a entrega.");
            return;
        }
        const selectedBairroOption = bairroSelect.options[bairroSelect.selectedIndex];
        const bairroNome = selectedBairroOption.dataset.nome;
        const formaPagamentoChecked = document.querySelector('input[name="pagamento"]:checked');
        if (!formaPagamentoChecked) {
            alert("Por favor, selecione uma forma de pagamento.");
            return;
        }
        const orderData = {
            nome_cliente: document.getElementById('nome_cliente').value,
            contato_cliente: document.getElementById('contato_cliente').value,
            endereco_cliente: `${document.getElementById('endereco_rua').value}, ${bairroNome}`,
            observacoes: document.getElementById('observacoes').value,
            cart: cart,
            total: subtotal + taxaEntrega,
            taxa_entrega: taxaEntrega,
            forma_pagamento: formaPagamentoChecked.value
        };
        try {
            const response = await fetch(`${API_URL}pedidos.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(orderData)
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.error || "Erro desconhecido");
            alert(`Pedido #${result.id} recebido! O total é ${formatCurrency(orderData.total)}. Entraremos em contato para confirmar a entrega.`);
            cart = [];
            saveCartToStorage();
            renderCart();
            checkoutForm.reset();
            bairroSelect.selectedIndex = 0;
            checkoutModal.style.display = 'none';
        } catch (error) {
            alert(`Ocorreu um erro ao enviar seu pedido: ${error.message}`);
        }
    });

    const initialLoad = async () => {
        try {
            const response = await fetch(`${API_URL}produtos.php?context=loja`);
            products = await response.json();
            renderProducts(products);
            loadCartFromStorage();
            populateBairrosDropdown();
        } catch (error) {
            console.error('Erro ao carregar a loja:', error);
            if(menuCategoriesContainer) menuCategoriesContainer.innerHTML = '<p class="empty-state">Erro ao carregar o cardápio. Tente novamente mais tarde.</p>';
        }
    };

    initialLoad();
});