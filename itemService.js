// Single Responsibility: Handles browser localStorage persistence only
class LocalStorageRepository {
    constructor(storageKey = 'lostAndFoundItems') {
        this.storageKey = storageKey;
    }

    getAll() {
        return JSON.parse(localStorage.getItem(this.storageKey)) || [];
    }

    saveAll(items) {
        localStorage.setItem(this.storageKey, JSON.stringify(items));
    }
}

// Single Responsibility & Dependency Inversion:
// Handles validation, item creation, deletion, and filtering via an injected storage object
class ItemService {
    constructor(storage) {
        this.storage = storage;
    }

    getItems() {
        return this.storage.getAll();
    }

    addItem(name, category = 'Lost', description = '') {
        const cleanName = (name || '').trim();
        if (!cleanName) {
            throw new Error('Item name cannot be empty.');
        }

        const validCategory = category === 'Found' ? 'Found' : 'Lost';
        const formattedDate = new Date().toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });

        const newItem = {
            id: Date.now(), // Unique ID based on timestamp
            name: cleanName,
            category: validCategory,
            description: (description || '').trim(),
            dateReported: formattedDate
        };

        const items = this.storage.getAll();
        items.push(newItem);
        this.storage.saveAll(items);
        return newItem;
    }

    deleteItem(id) {
        const items = this.storage.getAll();
        const updatedItems = items.filter(item => item.id !== id);
        this.storage.saveAll(updatedItems);
        return updatedItems;
    }

    filterItems(searchQuery = '', categoryFilter = 'All') {
        const items = this.storage.getAll();
        const query = searchQuery.trim().toLowerCase();

        return items.filter(item => {
            // Default to 'Lost' if an older Sprint 1 item has no category property
            const itemCategory = item.category || 'Lost';
            const matchesCategory = categoryFilter === 'All' || itemCategory === categoryFilter;

            const matchesSearch = !query ||
                item.name.toLowerCase().includes(query) ||
                (item.description && item.description.toLowerCase().includes(query));

            return matchesCategory && matchesSearch;
        });
    }
}

// Makes classes importable in Node.js tests while working normally in browser <script> tags
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ItemService, LocalStorageRepository };
}