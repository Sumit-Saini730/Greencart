import React from 'react'
import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom'

function Loading() {
    const navigate = useNavigate();
    let {search} = useLocation();
    const query = new URLSearchParams(search);
    const nextUrl = query.get('next');

    useEffect(() => {
        let setTimer;
        if(nextUrl){
            setTimer = setTimeout(() => {
                navigate(`/${nextUrl}`);
            }, 5000);
        }

        return () => {
            clearTimeout(setTimer);
        }
    }, [nextUrl])
  return (
    <div className='flex justify-center items-center h-screen'>
        <div className='animate-spin rounded-full h-24 w-24 border-4 border-gray-300 border-t-primary'>

        </div>
    </div>
  )
}

export default Loading