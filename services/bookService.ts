import { Book } from '../types';
import { getSupabaseClient } from './supabaseClient';

// Fetch all books from the 'books' table in Supabase
export const fetchBooks = async (): Promise<Book[]> => {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('books')
    .select('*')
    .order('title', { ascending: true });

  if (error) {
    console.error('Error fetching books:', error);
    throw error;
  }
  
  // Map the data from Supabase to the application's Book type.
  // A placeholder cover image is generated if one is not provided in the database.
  return data.map(book => ({
    ...book,
    cover: book.cover || `https://picsum.photos/seed/${book.title.replace(/\s+/g, '-')}-${book.id}/400/600`,
  })) as Book[];
};

// Add a new book to the database
export const addBook = async (bookData: { title: string; author: string; category: string }): Promise<Book> => {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
        .from('books')
        .insert([
            { 
                title: bookData.title, 
                author: bookData.author, 
                category: bookData.category,
                available: true // New books are available by default
            }
        ])
        .select()
        .single(); // Use .single() to get the newly created record back

    if (error) {
        console.error('Error adding book:', error);
        throw error;
    }

    return {
        ...data,
        cover: data.cover || `https://picsum.photos/seed/${data.title.replace(/\s+/g, '-')}-${data.id}/400/600`,
    } as Book;
};

// Update a book's availability status in the database
export const updateBookAvailability = async (bookId: string, available: boolean): Promise<Book> => {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
        .from('books')
        .update({ available })
        .eq('id', bookId)
        .select()
        .single();

    if (error) {
        console.error('Error updating book:', error);
        throw error;
    }

    return {
        ...data,
        cover: data.cover || `https://picsum.photos/seed/${data.title.replace(/\s+/g, '-')}-${data.id}/400/600`,
    } as Book;
};
