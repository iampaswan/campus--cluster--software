import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BookOpen, Loader2 } from "lucide-react";
import { geAllCourses } from "../../configuration/courseConfiguration";

interface Course {
  id: string;
  title: string;
  slug: string;
  description?: string;
  thumbnail?: string;
  banner?: string;
  level: string;
  language: string;
  price: number;
  isPaid: boolean;
  certificate: boolean;
  visibility: string;
  status: string;
  createdAt: string;
}

interface CoursesResponse {
  success: boolean;
  message: string;
  data: Course[];
  pagination?: { total: number; page: number; limit: number; totalPages: number };
}

const ExploreCourses = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchCourses = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await geAllCourses();
      const result = response.data as CoursesResponse;
      if (result.success) setCourses(result.data || []);
      else setError("Unable to fetch courses");
    } catch (err) {
      console.error("Explore courses error:", err);
      setError("Something went wrong while fetching courses");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCourses(); }, []);

  const formatPrice = (course: Course) => {
    if (!course.isPaid) return "Free";
    return new Intl.NumberFormat("en-IN", {
      style: "currency", currency: "INR", maximumFractionDigits: 0,
    }).format(course.price);
  };

  if (loading) return (
    <div className="flex justify-center py-20">
      <Loader2 size={28} className="animate-spin text-gray-500" />
    </div>
  );

  if (error) return (
    <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
      {error}<button onClick={fetchCourses} className="ml-3 font-medium underline">Retry</button>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-md font-bold text-gray-900 dark:text-white">Explore Courses</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-zinc-400">Discover new skills and expand your knowledge.</p>
        </div>
        <span className="shrink-0 rounded-full bg-gray-100 px-2.5 py-1 text-xs text-gray-600 dark:bg-zinc-800 dark:text-zinc-300">
          {courses.length} Courses
        </span>
      </div>

      {courses.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 bg-white py-20 dark:border-zinc-700 dark:bg-zinc-900">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 dark:bg-zinc-800">
            <BookOpen size={26} className="text-gray-500" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white">No courses available</h3>
          <p className="mt-1 text-sm text-gray-500">Check back later for new courses.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {courses.map((course) => (
            <div key={course.id} className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900">
              <div className="relative h-24 bg-gray-100 dark:bg-zinc-800">
                {course.thumbnail || course.banner ? (
                  <img src={course.thumbnail || course.banner} alt={course.title} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center"><BookOpen size={20} className="text-gray-400" /></div>
                )}
              </div>
              <div className="p-2.5">
                <div className="mb-1 flex items-start justify-between gap-1">
                  <h2 className="line-clamp-2 text-xs font-semibold text-gray-900 dark:text-white">{course.title}</h2>
                  <span className="shrink-0 rounded-full bg-gray-100 px-1.5 py-0.5 text-[10px] capitalize text-gray-600 dark:bg-zinc-800 dark:text-zinc-300">{course.level}</span>
                </div>
                {course.description && <p className="mb-2 line-clamp-1 text-[11px] text-gray-500 dark:text-zinc-400">{course.description}</p>}
                <div className="flex items-center justify-between border-t border-gray-100 pt-1.5 dark:border-zinc-800">
                  <span className="rounded-full bg-gray-100 px-1.5 py-0.5 text-[10px] capitalize text-gray-600 dark:bg-zinc-800 dark:text-zinc-300">{course.language}</span>
                  <span className="text-xs font-medium text-gray-900 dark:text-white">{formatPrice(course)}</span>
                </div>
                <div className="mt-2">
                  <Link to={`/courses/${course.slug}`} className="text-[11px] font-medium text-blue-600 hover:underline dark:text-blue-400">
                    View Details <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ExploreCourses;
