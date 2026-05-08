import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { Button } from "../bases/Button";

type NotFoundProps = {
  linkGoBack?: string;
};

const NotFound: React.FC<NotFoundProps> = ({ linkGoBack }) => {
  const router = useRouter();
  const [show, setShow] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShow(true);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  const handleBack = () => {
    if (linkGoBack) {
      router.push(linkGoBack);
    } else {
      router.back();
    }
  };

  if (!show) return null;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center p-4">
      <h1 className="text-4xl font-bold mb-4">404 - Page not found</h1>
      <p className="text-lg mb-6">The page you are looking for does not exist or has been moved.</p>
      <Button
        className="btn btn-primary px-3 py-[10px] rounded-lg w-[120px] text-[14px]"
        onClick={handleBack}
      >
        Go Back
      </Button>
    </div>
  );
};

export default NotFound;
