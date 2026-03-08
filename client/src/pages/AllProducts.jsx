import React, { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux';
import { fetchProducts } from '../features/product/productSlice';
import ProductCard from '../components/ProductCard';
import Spinner from '../components/Spinner';

function AllProducts() {
  const dispatch = useDispatch();
  const { products, loading, error, page, totalPages } = useSelector((state) => state.product);


  useEffect(() => {
    dispatch(fetchProducts({ page: 1 }));
  }, [dispatch])

  if (loading) return (
    <div className='min-h-screen flex items-center justify-center'>
      <Spinner />
    </div>
  )
  if(error) return <p className='text-xl text-red-500 font-medium'>{error}</p>
  
  return (
      <div className='mt-16 flex flex-col'>
        <div className='flex flex-col items-end w-max'>
          <p className='text-2xl font-medium uppercase'>All Products</p>
          <div className='w-16 h-0.5 bg-primary rounded-full'></div>
        </div>

        <div className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 mt-6 gap-3 md:gap-6'>
          {products.map((product, index) => (
            <ProductCard key={index} product={product} />
          ))}
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-center mt-10 gap-2">

          <button
            className="px-3 py-1.5 rounded border border-gray-300 text-sm
               hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={page === 1}
            onClick={() => dispatch(fetchProducts({ page: page - 1 }))}
          >
            Prev
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNumber) => (
            <button
              key={pageNumber}
              disabled={page === pageNumber}
              onClick={() => dispatch(fetchProducts({ page: pageNumber }))}
              className={`px-3 py-1.5 rounded border text-sm ${page === pageNumber ? "bg-primary text-white border-primary cursor-default" : "border-gray-300 hover:bg-gray-100"}disabled:opacity-70`}
            >
              {pageNumber}
            </button>

          ))}

          <button
            className="px-3 py-1.5 rounded border border-gray-300 text-sm
               hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={page === totalPages}
            onClick={() => dispatch(fetchProducts({ page: page + 1 }))}
          >
            Next
          </button>

        </div>

      </div>
  )
}

export default AllProducts