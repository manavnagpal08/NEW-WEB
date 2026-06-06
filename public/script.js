document.addEventListener('DOMContentLoaded', () => {
    const trackBtn = document.getElementById('trackBtn');
    const orderIdInput = document.getElementById('orderIdInput');
    const loader = document.getElementById('loader');
    const resultCard = document.getElementById('resultCard');
    const errorCard = document.getElementById('errorCard');
    
    // Result elements
    const statusTitle = document.getElementById('statusTitle');
    const carrierBadge = document.getElementById('carrierBadge');
    const statusMessage = document.getElementById('statusMessage');
    const detailOrderId = document.getElementById('detailOrderId');
    const detailTracking = document.getElementById('detailTracking');
    const detailDate = document.getElementById('detailDate');
    const detailUpdated = document.getElementById('detailUpdated');

    const fetchOrder = async (orderId) => {
        // Hide previous results
        resultCard.classList.add('hidden');
        errorCard.classList.add('hidden');
        loader.classList.remove('hidden');

        try {
            const response = await fetch(`/api/order-status?orderId=${encodeURIComponent(orderId)}`);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to fetch order status');
            }

            // Populate data
            statusTitle.textContent = data.status;
            carrierBadge.textContent = data.carrier;
            statusMessage.textContent = data.message;
            detailOrderId.textContent = data.orderId;
            detailTracking.textContent = data.trackingNumber;
            detailDate.textContent = data.estimatedDelivery;
            
            // Format date
            const updateDate = new Date(data.lastUpdated);
            detailUpdated.textContent = updateDate.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});

            // Set color based on status
            if (data.status === 'Cancelled') {
                statusTitle.style.color = '#ef4444'; // Red
            } else if (data.status === 'Processing') {
                statusTitle.style.color = '#fbbf24'; // Yellow
            } else if (data.status === 'Delivered') {
                statusTitle.style.color = '#34d399'; // Green
            } else {
                statusTitle.style.color = '#60a5fa'; // Blue
            }

            // Show result
            loader.classList.add('hidden');
            resultCard.classList.remove('hidden');
        } catch (error) {
            document.getElementById('errorMessage').textContent = error.message;
            loader.classList.add('hidden');
            errorCard.classList.remove('hidden');
        }
    };

    trackBtn.addEventListener('click', () => {
        const orderId = orderIdInput.value.trim();
        if (orderId) {
            fetchOrder(orderId);
        }
    });

    orderIdInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            const orderId = orderIdInput.value.trim();
            if (orderId) {
                fetchOrder(orderId);
            }
        }
    });

    const recentOrdersList = document.getElementById('recentOrdersList');

    const fetchRecentOrders = async () => {
        try {
            const response = await fetch('/api/orders');
            const data = await response.json();
            
            if (data.orders && data.orders.length > 0) {
                recentOrdersList.innerHTML = '';
                data.orders.forEach(order => {
                    const row = document.createElement('div');
                    row.className = 'order-row';
                    
                    let statusColor = '#60a5fa'; // Blue
                    if (order.status === 'Cancelled') statusColor = '#ef4444';
                    else if (order.status === 'Processing') statusColor = '#fbbf24';
                    else if (order.status === 'Delivered') statusColor = '#34d399';

                    row.innerHTML = `
                        <div class="order-row-info">
                            <span class="order-row-id">#${order.orderId}</span>
                            <span class="order-row-date">Est. ${order.estimatedDelivery}</span>
                        </div>
                        <span class="order-row-status" style="color: ${statusColor}">${order.status}</span>
                    `;

                    row.addEventListener('click', () => {
                        orderIdInput.value = order.orderId;
                        fetchOrder(order.orderId);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                    });

                    recentOrdersList.appendChild(row);
                });
            } else {
                recentOrdersList.innerHTML = '<p style="color: var(--text-muted); font-size: 0.875rem;">No recent orders found.</p>';
            }
        } catch (error) {
            recentOrdersList.innerHTML = '<p style="color: #fca5a5; font-size: 0.875rem;">Failed to load recent orders.</p>';
        }
    };

    // Load recent orders on startup
    fetchRecentOrders();
});
