
import React from 'react';
import { Book } from '../types';

interface BookCardProps {
  book: Book;
  onBorrowReturn: (bookId: string) => void;
}

const BookCard: React.FC<BookCardProps> = ({ book, onBorrowReturn }) => {
  const availabilityText = book.available ? 'Available' : 'Borrowed';
  const availabilityColor = book.available ? 'text-green-600' : 'text-red-600';
  const buttonText = book.available ? 'Borrow' : 'Return';
  const buttonColor = book.available ? 'bg-[#D1AC62] hover:bg-[#b99551]' : 'bg-gray-500 hover:bg-gray-600';

  return (
    <div className="bg-white rounded-lg p-4 flex flex-col items-center shadow-sm hover:shadow-lg transition-shadow duration-300 transform hover:-translate-y-1">
      <div className="w-full aspect-[2/3] mb-4">
        <img 
          src={book.cover} 
          alt={book.title} 
          className="w-full h-full object-cover rounded-md"
        />
      </div>
      <h3 className="text-base font-bold text-gray-800 text-center mb-1 h-12 overflow-hidden" title={book.title}>
        {book.title}
      </h3>
      <p className="text-sm text-gray-500 text-center mb-3 h-5 overflow-hidden" title={book.author}>
        {book.author}
      </p>
      <p className={`text-xs font-bold mb-4 ${availabilityColor}`}>
        {availabilityText}
      </p>
      <button 
        onClick={() => onBorrowReturn(book.id)}
        className={`w-full text-white font-bold py-2 px-4 rounded-md transition-colors duration-300 ${buttonColor}`}
      >
        {buttonText}
      </button>
    </div>
  );
};

export default BookCard;
