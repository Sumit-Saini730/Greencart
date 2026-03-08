import React from 'react'
import MainBanner from '../components/MainBanner'
import Categories from '../components/Categories'
import LatestProducts from '../components/LatestProducts'
import BottomBanner from '../components/BottomBanner'
import NewsLetter from '../components/NewsLetter'

function Home() {
  return (
    <div className='mt-10'>
        <MainBanner />
        <Categories />
        <LatestProducts />
        <BottomBanner />
        <NewsLetter />
    </div>
  )
}

export default Home