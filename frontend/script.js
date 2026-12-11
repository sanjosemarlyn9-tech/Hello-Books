const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");

let cart = [];


const addButtons = document.querySelectorAll(".book-card button");

addButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        const bookCard = button.parentElement;

        const title = bookCard.querySelector("h3").textContent;
        const author = bookCard.querySelector("p").textContent;

        const price = parseFloat(
            bookCard.querySelector("h4").textContent.replace("₱", "").replace(",", "")
        );

        const quantityInput = bookCard.querySelector(".quantity");
        const stockElement = bookCard.querySelector(".stock");

        const quantity = quantityInput ? parseInt(quantityInput.value) : 1;
        const stock = stockElement ? parseInt(stockElement.textContent) : 10;

        if (quantity < 1 || quantity > stock) {
            alert("Invalid quantity! Please check the available stock.");
            return;
        }

        const book = {
            title: title,
            author: author,
            price: price,
            quantity: quantity
        };

       const existingBook = cart.find(item => item.title === title);

if (existingBook) {
    existingBook.quantity += quantity;
} else {
    cart.push(book);
}

        if (stockElement) {
            stockElement.textContent = stock - quantity;
        }

        displayCart();

    });

});


function displayCart() {

    cartItems.innerHTML = "";

    let total = 0;

    cart.forEach(function(book) {

        const item = document.createElement("p");
        const subtotal = book.price * book.quantity;

        item.textContent =
            book.title + " x " + book.quantity +
            " - ₱" + subtotal.toFixed(2);

        cartItems.appendChild(item);

        total += subtotal;

    });

    if (cart.length === 0) {
        cartItems.textContent = "Your cart is currently empty.";
    }

    cartTotal.textContent = total.toFixed(2);

}

 
function displayCart() {

    cartItems.innerHTML = "";

    let total = 0;

    cart.forEach(function(book) {

        const item = document.createElement("p");
        const subtotal = book.price * book.quantity;

        item.textContent =
            book.title + " x " + book.quantity +
            " - ₱" + subtotal.toFixed(2);

        cartItems.appendChild(item);

        total += subtotal;

    });

    if (cart.length === 0) {
        cartItems.textContent = "Your cart is currently empty.";
    }

    cartTotal.textContent = total.toFixed(2);

}
const checkoutBtn = document.getElementById("checkoutBtn");

const orderConfirmation = document.getElementById("orderConfirmation");
const orderDetails = document.getElementById("orderDetails");
const orderTotal = document.getElementById("orderTotal");


checkoutBtn.addEventListener("click", async function() {

    if (cart.length === 0) {
        alert("Your cart is empty! Please add a book first.");
        return;
    }

    try {
        let total = 0;
        orderDetails.innerHTML = "";

       
for (const book of cart) {

    const response = await fetch(
        "https://refactored-space-xylophone-77x4w9j4q6w7hr757-8000.app.github.dev/api/order",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                price: book.price,
                quantity: book.quantity
            })
        }
    );

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.error || "Order processing failed.");
    }

    const subtotal = Number(result.subtotal);
    total += subtotal;

    const item = document.createElement("p");

    item.textContent =
        book.title + " x " + book.quantity +
        " - ₱" + subtotal.toFixed(2);

    orderDetails.appendChild(item);
}


        orderTotal.textContent = total.toFixed(2);
        orderConfirmation.style.display = "block";

        cart = [];
        displayCart();

        orderConfirmation.scrollIntoView({
            behavior: "smooth"
        });

        alert("Order successfully processed by COBOL!");

    } catch (error) {
        alert("Error processing order: " + error.message);
    }

});

   
const continueShopping = document.getElementById("continueShopping");

continueShopping.addEventListener("click", function() {

    orderConfirmation.style.display = "none";

    document.getElementById("books").scrollIntoView({
        behavior: "smooth"
    });

});


const searchInput = document.getElementById("searchInput");
const apiResults = document.getElementById("apiResults");

let searchTimer;

searchInput.addEventListener("input", function() {

    const searchText = searchInput.value.trim().toLowerCase();
    const bookCards = document.querySelectorAll(".book-card");

   
    bookCards.forEach(function(card) {

        const bookTitle = card.querySelector("h3").textContent.toLowerCase();
        const bookAuthor = card.querySelector("p").textContent.toLowerCase();

        if (bookTitle.includes(searchText) || bookAuthor.includes(searchText)) {
            card.style.display = "";
        } else {
            card.style.display = "none";
        }

    });

    
    apiResults.innerHTML = "";

    clearTimeout(searchTimer);

    if (searchText === "") {
        return;
    }

   
    searchTimer = setTimeout(async function() {

        apiResults.innerHTML = "<p>Searching additional books...</p>";

        try {

            const response = await fetch(
                "https://openlibrary.org/search.json?q=" +
                encodeURIComponent(searchText) +
                "&fields=title,author_name,cover_i,first_publish_year&limit=8"
            );

            if (!response.ok) {
                throw new Error("Unable to fetch books.");
            }

            const data = await response.json();

            apiResults.innerHTML = "";

            
            const existingTitles = Array.from(
                document.querySelectorAll(".book-card h3")
            ).map(function(book) {
                return book.textContent.toLowerCase();
            });

            const newBooks = data.docs.filter(function(book) {
                return book.title &&
                    !existingTitles.includes(book.title.toLowerCase());
            });

            if (newBooks.length === 0) {
                apiResults.textContent = "No additional books found.";
                return;
            }

            const heading = document.createElement("h2");
            heading.textContent = "More Books from Open Library";
            apiResults.appendChild(heading);

            newBooks.forEach(function(book) {

                const card = document.createElement("div");
                card.className = "api-book-card";

                const title = document.createElement("h3");
                title.textContent = book.title;

                const author = document.createElement("p");
                author.textContent = "Author: " +
                    (book.author_name ? book.author_name.join(", ") : "Unknown");

                const year = document.createElement("p");
                year.textContent = "First Published: " +
                    (book.first_publish_year || "Unknown");

                card.appendChild(title);
                card.appendChild(author);
                card.appendChild(year);

                if (book.cover_i) {
                    const cover = document.createElement("img");
                    cover.src = "https://covers.openlibrary.org/b/id/" +
                        book.cover_i + "-M.jpg";
                    cover.alt = book.title + " book cover";
                    card.appendChild(cover);
                }

                const note = document.createElement("p");
                note.textContent = "Catalog result – not yet available for purchase.";
                card.appendChild(note);

                apiResults.appendChild(card);

            });

        } catch (error) {

            apiResults.innerHTML =
                "<p>Unable to load additional books. Please try again.</p>";

            console.error(error);

        }

    }, 700);

});
