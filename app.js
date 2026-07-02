document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const menuCards = document.querySelectorAll('.menu-card');
    const customerForm = document.getElementById('customerForm');
    const nameInput = document.getElementById('cust-name');
    const phoneInput = document.getElementById('cust-phone');
    const addressInput = document.getElementById('cust-address');
    
    const summaryList = document.getElementById('summaryList');
    const grandTotalDisplay = document.getElementById('grandTotalDisplay');
    const placeOrderBtn = document.getElementById('placeOrderBtn');
    
    const receiptModal = document.getElementById('receiptModal');
    const receiptText = document.getElementById('receiptText');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const downloadReceiptBtn = document.getElementById('downloadReceiptBtn');

    // State object to track selected items
    let selectedItems = {};

    // 1. Category Filtering Logic
    const filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            // Toggle active class on buttons
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filterValue = btn.dataset.filter;

            // Hide/Show menu cards based on category filter
            menuCards.forEach(card => {
                const category = card.dataset.category;
                if (filterValue === 'all' || category === filterValue) {
                    card.classList.remove('hidden');
                } else {
                    card.classList.add('hidden');
                }
            });
        });
    });

    // 2. Setup Menu Card Control Actions
    menuCards.forEach(card => {
        const itemId = card.dataset.item;
        const price = parseInt(card.dataset.price);
        const checkbox = card.querySelector('.item-checkbox');
        const qtyInput = card.querySelector('.qty-input');
        const minusBtn = card.querySelector('.qty-btn.minus');
        const plusBtn = card.querySelector('.qty-btn.plus');
        const itemName = card.querySelector('h3').textContent;

        // Checkbox change listener
        checkbox.addEventListener('change', () => {
            if (checkbox.checked) {
                qtyInput.disabled = false;
                minusBtn.disabled = false;
                plusBtn.disabled = false;
                
                selectedItems[itemId] = {
                    name: itemName,
                    price: price,
                    qty: parseInt(qtyInput.value) || 1
                };
            } else {
                qtyInput.disabled = true;
                minusBtn.disabled = true;
                plusBtn.disabled = true;
                qtyInput.value = 1; // Reset to 1
                
                delete selectedItems[itemId];
            }
            calculateAndDisplayTotal();
        });

        // Plus button click
        plusBtn.addEventListener('click', () => {
            let val = parseInt(qtyInput.value) || 1;
            if (val < 100) {
                val++;
                qtyInput.value = val;
                if (checkbox.checked) {
                    selectedItems[itemId].qty = val;
                    calculateAndDisplayTotal();
                }
            }
        });

        // Minus button click
        minusBtn.addEventListener('click', () => {
            let val = parseInt(qtyInput.value) || 1;
            if (val > 1) {
                val--;
                qtyInput.value = val;
                if (checkbox.checked) {
                    selectedItems[itemId].qty = val;
                    calculateAndDisplayTotal();
                }
            }
        });
    });

    // 3. Calculate Totals & Render Order Summary Sidebar (with direct delete option)
    function calculateAndDisplayTotal() {
        summaryList.innerHTML = '';
        let total = 0;
        const itemKeys = Object.keys(selectedItems);

        if (itemKeys.length === 0) {
            summaryList.innerHTML = '<p class="empty-msg">No items selected.</p>';
            grandTotalDisplay.textContent = '₹0';
            return;
        }

        itemKeys.forEach(key => {
            const item = selectedItems[key];
            const subtotal = item.price * item.qty;
            total += subtotal;

            const row = document.createElement('div');
            row.className = 'summary-row';
            row.innerHTML = `
                <div class="sum-item-details">
                    <button type="button" class="delete-item-btn" data-item-id="${key}" title="Remove item">
                        <i class="fa-solid fa-trash-can"></i>
                    </button>
                    <span>${item.name} x${item.qty}</span>
                </div>
                <span>₹${subtotal}</span>
            `;
            summaryList.appendChild(row);
        });

        grandTotalDisplay.textContent = `₹${total}`;

        // Bind delete button events dynamically
        const deleteButtons = summaryList.querySelectorAll('.delete-item-btn');
        deleteButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const itemIdToRemove = btn.dataset.itemId;
                const checkbox = document.getElementById(`chk-${itemIdToRemove}`);
                if (checkbox) {
                    checkbox.checked = false;
                    // Trigger the checkbox change event handler manually
                    checkbox.dispatchEvent(new Event('change'));
                }
            });
        });
    }

    // 4. Form validation inputs
    const formFields = [nameInput, phoneInput, addressInput];
    formFields.forEach(field => {
        field.addEventListener('input', () => validateField(field));
        field.addEventListener('blur', () => validateField(field));
    });

    function validateField(input) {
        const group = input.closest('.form-group');
        let isValid = true;

        if (input.required && !input.value.trim()) {
            isValid = false;
        } else if (input.id === 'cust-phone') {
            // Check for exactly 10 digits
            const phonePattern = /^\d{10}$/;
            isValid = phonePattern.test(input.value.trim());
        }

        if (isValid) {
            group.classList.remove('invalid');
        } else {
            group.classList.add('invalid');
        }

        return isValid;
    }

    function isFormValid() {
        let valid = true;
        formFields.forEach(field => {
            if (!validateField(field)) {
                valid = false;
            }
        });
        return valid;
    }

    // 5. Submit Form & Show Receipt Modal
    placeOrderBtn.addEventListener('click', () => {
        const items = Object.keys(selectedItems);
        const valid = isFormValid();

        if (!valid) {
            // Add shake class to form container
            const formContainer = document.querySelector('.form-container');
            formContainer.classList.add('shake');
            setTimeout(() => {
                formContainer.classList.remove('shake');
            }, 400);
            return;
        }

        if (items.length === 0) {
            alert('Please select at least one menu item before placing your order.');
            return;
        }

        // Calculate Grand Total and construct items block matching expected console output format
        let grandTotal = 0;
        let itemsBlock = '';
        
        items.forEach(key => {
            const item = selectedItems[key];
            const subtotal = item.price * item.qty;
            grandTotal += subtotal;
            itemsBlock += `${item.name} x${item.qty} = ${subtotal}\n`;
        });

        const customerName = nameInput.value.trim();

        // Print exactly what output specifications require
        const receipt = `Customer:\n${customerName}\n${itemsBlock}----------------------\nGrand Total = ₹${grandTotal}\nThank You for Ordering!`;

        // Populate receipt text
        receiptText.textContent = receipt;

        // Show Modal
        receiptModal.classList.add('active');
    });

    // 6. Close Modal and Reset Form state
    closeModalBtn.addEventListener('click', () => {
        receiptModal.classList.remove('active');
        customerForm.reset();

        // Clear invalid classes
        formFields.forEach(field => {
            field.closest('.form-group').classList.remove('invalid');
        });

        // Reset menu inputs
        menuCards.forEach(card => {
            const checkbox = card.querySelector('.item-checkbox');
            const qtyInput = card.querySelector('.qty-input');
            const minusBtn = card.querySelector('.qty-btn.minus');
            const plusBtn = card.querySelector('.qty-btn.plus');

            checkbox.checked = false;
            qtyInput.disabled = true;
            minusBtn.disabled = true;
            plusBtn.disabled = true;
            qtyInput.value = 1;
        });

        // Reset category filter to All
        const defaultFilterBtn = document.querySelector('.filter-btn[data-filter="all"]');
        if (defaultFilterBtn) {
            defaultFilterBtn.click();
        }

        selectedItems = {};
        calculateAndDisplayTotal();
    });

    // 7. Download Receipt as text file
    downloadReceiptBtn.addEventListener('click', () => {
        const text = receiptText.textContent;
        const blob = new Blob([text], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        
        const customerName = nameInput.value.trim().toLowerCase().replace(/\s+/g, '_') || 'order';
        
        a.href = url;
        a.download = `receipt_${customerName}.txt`;
        document.body.appendChild(a);
        a.click();
        
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    });

    // Close modal when clicking outside contents
    receiptModal.addEventListener('click', (e) => {
        if (e.target === receiptModal) {
            closeModalBtn.click();
        }
    });
});
