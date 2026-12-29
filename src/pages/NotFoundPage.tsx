import React from 'react';
import { Link } from 'react-router-dom';

export const NotFoundPage: React.FC = () => {
  return (
    <main className="container-page py-20 sm:py-28">
      <h1 className="title-page">Page not found</h1>
      <p className="lead mt-4 max-w-[560px]">
        This address does not match any page on our site. Browse the colleges, or start from the
        home page.
      </p>
      <div className="flex flex-col sm:flex-row gap-3 mt-7">
        <Link to="/colleges" className="btn btn-strong">
          Explore All Colleges
        </Link>
        <Link to="/" className="btn btn-secondary">
          Go to Home Page
        </Link>
      </div>
    </main>
  );
};
