import React, { useEffect } from 'react'
import ProductCard from './ProductCard'
import { useSelector, useDispatch } from 'react-redux';
import { fetchProducts } from '../features/product/productSlice';
import Spinner from './Spinner';

function LatestProducts() {
  const dispatch = useDispatch();
  const { products, loading, error } = useSelector((state) => state.product)

  useEffect(() => {
    dispatch(fetchProducts({page: 1, limit: 6}));
  }, [dispatch])


  if(error){
    return <p className='text-xl text-red-500 font-medium'>{error}</p>
  }
  return (
    <div className='mt-16'>
      <p className='text-2xl md:text-3xl font-medium'>New Products</p>
      <div className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 mt-6 gap-3 md:gap-6'>
        {products.map((product, index) => (

          <ProductCard key={index} product={product} />
        ))}

      </div>
    </div>
  )
}

export default LatestProducts