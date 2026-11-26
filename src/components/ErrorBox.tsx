export default function ErrorBox({ message, className = "" }: { message: string; className?: string }) {
  return (
    <div
      role="alert"
      className={`rounded-xl border border-red-300 bg-red-50 p-4 text-red-800 dark:border-red-900 dark:bg-red-950/60 dark:text-red-200 ${className}`}
    >
      {message}
    </div>
  );
}
