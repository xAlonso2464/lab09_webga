type Props = {
  title: string;
  year: string;
  poster: string;
  type: string;
  onClick?: () => void;
};

export default function MovieCard({ title, year, poster, type, onClick }: Props) {
  const isNA = poster === "N/A";
  return (
    <div
      onClick={onClick}
      className="cursor-pointer rounded-2xl shadow-lg bg-white hover:shadow-2xl transition p-3 border border-gray-200"
    >
      <div className="aspect-[2/3] w-full overflow-hidden rounded-xl bg-gray-100">
        {isNA ? (
          <div className="w-full h-full grid place-items-center text-gray-400 text-sm">No Image</div>
        ) : (
          <img src={poster} alt={title} className="w-full h-full object-cover" />
        )}
      </div>
      <div className="mt-3">
        <h3 className="font-semibold text-gray-800 line-clamp-2">{title}</h3>
        <p className="text-sm text-gray-500">{year} · {type}</p>
      </div>
    </div>
  );
}
