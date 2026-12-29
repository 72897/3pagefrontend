import { Link, useLocation } from "react-router-dom";

const ComingSoon = () => {
  const name = useLocation().pathname.split("/")[1];

  return (
    <div className="flex h-full items-center justify-center p-6">
      <div className="text-center">
        <h1 className="mb-2 text-2xl font-semibold capitalize text-foreground">{name}</h1>
        <p className="mb-4 text-muted-foreground">This page is not part of the demo yet.</p>
        <Link to="/dashboard" className="text-primary underline hover:text-primary/90">
          Back to dashboard
        </Link>
      </div>
    </div>
  );
};

export default ComingSoon;
