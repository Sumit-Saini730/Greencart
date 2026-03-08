const Spinner = () => {
  return (
    <div className="flex justify-center items-center h-full w-full">
      <div className="relative w-16 h-16">
        <div className="absolute inset-0 border-4 border-blue-500 rounded-full animate-ping"></div>
        <div className="absolute inset-2 border-4 border-blue-400 rounded-full animate-spin"></div>
      </div>
    </div>
  );
};

export default Spinner;