import React, { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom'
import { fetchProducts } from '../features/product/productSlice';
import Spinner from "./Spinner";
import ProductCard from "./ProductCard";

function SearchResult() {
  const [params] = useSearchParams();
  const query = params.get("q");
  const id = params.get("product");
  const dispatch = useDispatch();
  const { products, loading, error } = useSelector((state) => state.product);

  useEffect(() => {
    if(query){
      dispatch(fetchProducts({ page: 1, search: query }));
    }
    else if(id){
      dispatch(fetchProducts({ id }));
    }
  }, [query])

  if (loading) return (
    <div className='min-h-screen flex items-center justify-center'>
      <Spinner />
    </div>
  )
  return (
    <>
      {error ? <p className='text-xl text-red-500 font-medium'>{error}</p>
        : (
          <div className='mt-16 flex flex-col'>
            <div className='flex flex-col items-end w-max'>
              <p className='text-2xl font-medium uppercase'>Search Result</p>
              <div className='w-16 h-0.5 bg-primary rounded-full'></div>
            </div>
            <div className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 mt-6 gap-3 md:gap-6'>
              {products.length > 0 ? products.map((product, index) => (
                <ProductCard key={index} product={product} />
              )) :
                <p className='text-xl text-primary font-medium'>No products found</p>
              }
            </div>
          </div>)
      }
    </>
  )
}

export default SearchResult