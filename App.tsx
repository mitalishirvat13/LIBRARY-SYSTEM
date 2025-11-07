import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Book, Category } from './types';
import { getInitializationError, initializeAndConnectSupabase } from './services/supabaseClient';
import { fetchBooks, addBook, updateBookAvailability } from './services/bookService';
import TopSearchBar from './components/TopSearchBar';
import ImageSlider from './components/ImageSlider';
import CategoryList from './components/CategoryList';
import BookCard from './components/BookCard';
import Spinner from './components/Spinner';
import AdminLoginModal from './components/AdminLoginModal';
import AddBookModal from './components/AddBookModal';
import SupabaseSetupModal from './components/SupabaseSetupModal';

const App: React.FC = () => {
  const [allBooks, setAllBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState<boolean>(false);
  const [isAddBookModalOpen, setIsAddBookModalOpen] = useState<boolean>(false);
  
  const [isSupabaseConnected, setIsSupabaseConnected] = useState(!getInitializationError());
  const [supabaseError, setSupabaseError] = useState<string | null>(getInitializationError());

  const loadBooks = useCallback(async () => {
    try {
      setError(null);
      setLoading(true);
      const books = await fetchBooks();
      setAllBooks(books);
    } catch (err) {
      console.error("Error fetching books:", err);
      let detailedMessage = "An unknown error occurred.";
      if (err && typeof err === 'object' && 'message' in err) {
          detailedMessage = (err as { message: string }).message;
      }
      const userFriendlyError = `Failed to load books. Please check your Supabase connection and table setup (e.g., 'books' table exists, RLS is disabled).\n\nError details: ${detailedMessage}`;
      setError(userFriendlyError);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch books if connected, otherwise wait.
  useEffect(() => {
    if (isSupabaseConnected) {
      loadBooks();
    } else {
      setLoading(false);
    }
  }, [isSupabaseConnected, loadBooks]);
  
  const handleSupabaseConnect = (url: string, anonKey: string) => {
    try {
      initializeAndConnectSupabase(url, anonKey);
      setSupabaseError(null);
      setIsSupabaseConnected(true);
    } catch (err) {
      const errorMsg = (err instanceof Error) ? err.message : 'An unknown error occurred during connection.';
      setSupabaseError(errorMsg);
      setIsSupabaseConnected(false);
    }
  };

  const categories = useMemo<Category[]>(() => {
    if (allBooks.length === 0) return [];
  
    const categoryCounts = allBooks.reduce((acc, book) => {
      if (typeof book.category === 'string') {
        acc[book.category] = (acc[book.category] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>);
  
    const sortedCategories = Object.keys(categoryCounts).sort();
  
    return [
      { id: 'all', name: 'All Books', count: allBooks.length },
      ...sortedCategories.map(categoryName => ({
        id: categoryName.toLowerCase(),
        name: categoryName,
        count: categoryCounts[categoryName]
      }))
    ];
  }, [allBooks]);

  const filteredBooks = useMemo(() => {
    return allBooks.filter(book => {
      const matchesCategory = selectedCategory === 'all' || (typeof book.category === 'string' && book.category.toLowerCase() === selectedCategory);
      const matchesSearch = 
        book.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
        book.author.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [allBooks, selectedCategory, searchQuery]);
  
  const handleBorrowReturn = useCallback(async (bookId: string) => {
    const bookToUpdate = allBooks.find(b => b.id === bookId);
    if (!bookToUpdate) return;

    const originalBooks = [...allBooks];
    setAllBooks(prevBooks => 
      prevBooks.map(book => 
        book.id === bookId ? { ...book, available: !book.available } : book
      )
    );

    try {
      await updateBookAvailability(bookId, !bookToUpdate.available);
    } catch (error) {
      console.error("Failed to update book status:", error);
      setAllBooks(originalBooks);
      const detail = (error && typeof error === 'object' && 'message' in error) ? (error as { message: string }).message : 'Please try again.';
      setError(`Failed to update book status. ${detail}`);
    }
  }, [allBooks]);

  const handleAdminLogin = (password: string) => {
    if (password === 'admin123') {
      setIsAdmin(true);
      setIsLoginModalOpen(false);
    } else {
      alert('Incorrect passkey.');
    }
  };

  const handleAdminLogout = () => {
    setIsAdmin(false);
  };
  
  const handleAddBook = async (bookData: { title: string; author: string; category: string }) => {
    try {
      const newBook = await addBook(bookData);
      setAllBooks(prevBooks => [newBook, ...prevBooks]);
      setIsAddBookModalOpen(false);
    } catch (error) {
        console.error("Failed to add book:", error);
        const detail = (error && typeof error === 'object' && 'message' in error) ? (error as { message: string }).message : 'Please try again.';
        setError(`Failed to add new book. ${detail}`);
    }
  };

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex justify-center items-center h-96">
          <Spinner />
        </div>
      );
    }

    if (error) {
      return <div className="text-center text-red-500 py-10 px-4 whitespace-pre-wrap">{error}</div>;
    }

    if (filteredBooks.length === 0) {
      return <div className="text-center text-gray-500 py-10">No books found. Try adjusting your search or filters.</div>;
    }

    const bestCollection = filteredBooks.slice(0, Math.ceil(filteredBooks.length / 2));
    const popularBooks = filteredBooks.slice(Math.ceil(filteredBooks.length / 2));

    return (
      <>
        {bestCollection.length > 0 && (
          <section>
            <div className="mt-6 mb-4 px-4 sm:px-6 lg:px-8">
              <h2 className="text-2xl font-bold text-gray-800">Best Collection</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 px-4 sm:px-6 lg:px-8">
              {bestCollection.map(book => (
                <BookCard key={book.id} book={book} onBorrowReturn={handleBorrowReturn} />
              ))}
            </div>
          </section>
        )}

        {popularBooks.length > 0 && (
          <section>
            <div className="mt-8 mb-4 px-4 sm:px-6 lg:px-8">
              <h2 className="text-2xl font-bold text-gray-800">Our Popular Books</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 px-4 sm:px-6 lg:px-8">
              {popularBooks.map(book => (
                <BookCard key={book.id} book={book} onBorrowReturn={handleBorrowReturn} />
              ))}
            </div>
          </section>
        )}
      </>
    );
  };
  
  if (!isSupabaseConnected) {
    return (
      <SupabaseSetupModal
        isOpen={true}
        onConnect={handleSupabaseConnect}
        initialError={supabaseError || undefined}
      />
    );
  }

  return (
    <>
      <div className="min-h-screen bg-[#F8F8F8] font-sans">
        <header className="sticky top-0 z-10 bg-[#F8F8F8]/80 backdrop-blur-sm">
          <TopSearchBar 
            searchQuery={searchQuery}
            onSearchChange={(e) => setSearchQuery(e.target.value)}
            onAdminClick={() => setIsLoginModalOpen(true)}
          />
        </header>
        
        <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <ImageSlider />

          <section>
            <div className="mt-8 mb-4 flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-800">Explore Categories</h2>
              {isAdmin && (
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setIsAddBookModalOpen(true)}
                    className="bg-green-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-green-700 transition-colors duration-300 text-sm"
                  >
                    Add Book
                  </button>
                  <button
                    onClick={handleAdminLogout}
                    className="bg-red-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-red-600 transition-colors duration-300 text-sm"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
            <CategoryList 
              categories={categories}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
            />
          </section>

          {renderContent()}
        </main>
        
        <AdminLoginModal 
          isOpen={isLoginModalOpen} 
          onClose={() => setIsLoginModalOpen(false)} 
          onLogin={handleAdminLogin}
        />
        <AddBookModal 
          isOpen={isAddBookModalOpen}
          onClose={() => setIsAddBookModalOpen(false)}
          onAddBook={handleAddBook}
        />
        
        <footer className="text-center py-8 mt-8 text-gray-500 text-sm">
          <p>Powered by Gemini. Designed with Tailwind CSS. Data by Supabase.</p>
        </footer>
      </div>
    </>
  );
};

export default App;
