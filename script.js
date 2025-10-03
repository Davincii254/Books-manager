
function CatalogueManager() {
    this.books = {};
    this.currentId = 1000;
}


CatalogueManager.prototype.assignId = function() {
    this.currentId += 1;
    return this.currentId;
};


//   Converts the book object map into an array for easy iteration in the UI.

CatalogueManager.prototype.getBooksArray = function() {
    // Converts the key-value map into an array of values (Book objects)
    return Object.values(this.books);
};


//   Adds a new Book object to the catalogue manifest.

CatalogueManager.prototype.addBook = function(book) {
    book.catalogId = this.assignId();
    this.books[book.catalogId] = book;
    renderCatalogue(); 
};


//   Retrieves a Book object based on its catalog ID.

CatalogueManager.prototype.findBook = function(id) {
    // Convert ID to string if stored as string keys
    const key = String(id);
    if (this.books[key] !== undefined) {
    return this.books[key];
    }
    return false;
};


//   Deletes a Book object from the catalogue based on its catalog ID.

CatalogueManager.prototype.deleteBook = function(id) {
    const key = String(id);
    if (this.books[key] === undefined) {
    return false;
    }
    delete this.books[key];
    renderCatalogue(); // Re-render the list after deletion
    return true;
};

// --- Business Logic for Book (The Data Object) ---

//   Represents a single title with its core properties.
 
function Book(title, author, genre, isAvailable = true) {
    this.title = title;
    this.author = author;
    this.genre = genre;
    this.isAvailable = isAvailable;
    this.catalogId = null; 
}


//  Returns the full display title and author for public view.

Book.prototype.getDisplayTitle = function() {
    return `"${this.title}" by ${this.author}`;
};

// --- UI and Application Logic ---
const libraryCatalogue = new CatalogueManager();
const bookListElement = document.getElementById('bookList');
const addBookForm = document.getElementById('addBookForm');
const bookCountElement = document.getElementById('bookCount');
const emptyMessage = document.getElementById('emptyMessage');

// Function to render the entire book catalogue list
function renderCatalogue() {
    const booksArray = libraryCatalogue.getBooksArray();
    bookListElement.innerHTML = ''; // Clear existing list
    
    bookCountElement.textContent = booksArray.length;
    
    if (booksArray.length === 0) {
        emptyMessage.classList.remove('hidden');
        bookListElement.appendChild(emptyMessage);
        return;
    } else {
        emptyMessage.classList.add('hidden');
    }

    booksArray.forEach(book => {
        const availabilityClass = book.isAvailable ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800';
        const availabilityText = book.isAvailable ? 'AVAILABLE' : 'CHECKED OUT';
        const buttonText = book.isAvailable ? 'Check Out' : 'Check In';
        const buttonColor = book.isAvailable ? 'bg-indigo-500 hover:bg-indigo-600' : 'bg-green-500 hover:bg-green-600';

        const bookCard = `
            <div class="book-card flex justify-between items-center p-4 border border-gray-200 rounded-lg shadow-sm transition hover:shadow-md">
                <div class="flex-grow">
                    <h3 class="text-lg font-semibold text-gray-800">${book.getDisplayTitle()}</h3>
                    <p class="text-sm text-gray-500">
                        SKU: ${book.catalogId} | Genre: ${book.genre}
                    </p>
                </div>
                
                <div class="flex items-center space-x-3 ml-4">
                    <!-- Status Badge -->
                    <span class="px-3 py-1 text-xs font-semibold rounded-full ${availabilityClass}">
                        ${availabilityText}
                    </span>
                    
                    <!-- Toggle Button -->
                    <button onclick="toggleAvailability(${book.catalogId})" 
                            class="py-2 px-3 text-sm rounded-lg text-white ${buttonColor} focus:outline-none transition duration-150 ease-in-out">
                        ${buttonText}
                    </button>

                    <!-- Delete Button -->
                    <button onclick="deleteBookItem(${book.catalogId})" 
                            class="text-gray-400 hover:text-red-500 transition duration-150 ease-in-out p-1 rounded-full">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fill-rule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 10-2 0v6a1 1 0 102 0V8z" clip-rule="evenodd" />
                        </svg>
                    </button>
                </div>
            </div>
        `;
        bookListElement.insertAdjacentHTML('beforeend', bookCard);
    });
}

// Form submission handler
addBookForm.addEventListener('submit', function(event) {
    event.preventDefault();
    
    const title = document.getElementById('title').value.trim();
    const author = document.getElementById('author').value.trim();
    const genre = document.getElementById('genre').value;

    if (title && author && genre) {
        // Create a new Book instance
        const newBook = new Book(title, author, genre, true);
        
        // Add to the catalogue (this also triggers renderCatalogue)
        libraryCatalogue.addBook(newBook);

        // Clear the form
        addBookForm.reset();
    } else {
        // Simple validation feedback (in a real app, use better validation)
        console.error("Please fill in all fields.");
    }
});

// Function to delete a book (called from the delete button)
window.deleteBookItem = function(id) {
    libraryCatalogue.deleteBook(id);
}

// Function to toggle availability (called from the Check In/Out button)
window.toggleAvailability = function(id) {
    const book = libraryCatalogue.findBook(id);
    if (book) {
        book.isAvailable = !book.isAvailable;
        renderCatalogue(); // Re-render to update the button and badge status
        console.log(`[STATUS] ${book.title} availability toggled to ${book.isAvailable}`);
    }
}

// Initial setup to load default books and render the list
function initializeCatalogue() {
    // Re-adding the example books from the original file to populate the list on load
    const bookA = new Book("Dune", "Frank Herbert", "Sci-Fi", true);
    const bookB = new Book("The Martian", "Andy Weir", "Sci-Fi", true);
    const bookC = new Book("Pride and Prejudice", "Jane Austen", "Classic", false);

    libraryCatalogue.addBook(bookA); // ID 1001
    libraryCatalogue.addBook(bookB); // ID 1002
    libraryCatalogue.addBook(bookC); // ID 1003

    // NOTE: We don't call renderCatalogue() here explicitly because addBook already does it.
}

initializeCatalogue();

