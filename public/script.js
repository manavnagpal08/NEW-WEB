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
});
