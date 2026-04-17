// import React from 'react'
import "./PageNumber.css";

function PageNumber({ currentPage, totalPages, onPageChange }) {
    const renderPageNumbers = () => {
        const pageNumbers = [];
    
        // Nút Previous
        pageNumbers.push(
          <button
            key="prev"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="page-btn"
          >
            ‹
          </button>
        );
    
        // Số trang
        for (let i = 1; i <= totalPages; i++) {
          pageNumbers.push(
            <button
              key={i}
              onClick={() => onPageChange(i)}
              className={`page-btn ${currentPage === i ? "active" : ""}`}
            >
              {i}
            </button>
          );
        }
    
        // Nút Next
        pageNumbers.push(
          <button
            key="next"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="page-btn"
          >
            ›
          </button>
        );
    
        return pageNumbers;
      };
    
      return <div className="pagination-container">{renderPageNumbers()}</div>;
}

export default PageNumber
