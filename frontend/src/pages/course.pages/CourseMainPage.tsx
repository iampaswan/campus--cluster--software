
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus, Search,
  BookOpen,
  Loader2,
} from "lucide-react";

import Button from "../../components/user-interface/Button";

import { getMyCourses, type Course } from "../../configuration/courseConfiguration";

const CourseMainPage = () => {
  const navigate = useNavigate();

  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchCourses = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getMyCourses();

      setCourses(response.data.data);
    } catch (error) {
      console.error("Failed to fetch courses:", error);
      setError("Failed to load your courses.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  return (
    <div className="space-y-4">

      {/* Header */}
      <div className="mb-6 flex items-center justify-between gap-4">

        <div className="min-w-0">
          <h1 className="truncate text-md  font-bold text-gray-900 dark:text-zinc-100 dark:text-white ">
            My Courses
          </h1>

        </div>


        <div className="flex items-center gap-2 ">
          <div className="hidden lg:block">
            <div className="relative group">
              <Search
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-zinc-500 dark:text-zinc-500 transition-colors duration-200 group-focus-within:text-blue-500"
              />
              <input
                placeholder="Search Course..."
                className="w-full border border-gray-200 dark:border-zinc-700 dark:border-zinc-800 rounded-full pl-11 pr-4 py-0.5 bg-gray-50/50 dark:bg-zinc-900/50 text-sm placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 transition-all shadow-sm"
              />

            </div>
          </div>


          <Button
            onClick={() => navigate("/courses/create")}
            size="sm"
            className="rounded-full"
            variant="secondary"
          >
            <Plus size={15} />
            Create
          </Button>


          <Button
            size="sm"
            variant="secondary"

          >
            My Courses
          </Button>
        </div>

      </div>


      {/* Loading */}
      {loading && (
        <div className="flex justify-center py-20">
          <Loader2
            size={28}
            className="animate-spin text-gray-500 dark:text-zinc-400"
          />
        </div>
      )}


      {/* Error */}
      {!loading && error && (
        <div className="
          rounded-lg
          border
          border-red-200
          bg-red-50
          p-4
          text-sm
          text-red-600
        ">
          {error}

          <button
            onClick={fetchCourses}
            className="ml-3 font-medium underline"
          >
            Retry
          </button>
        </div>
      )}


      {/* Empty State */}
      {!loading &&
        !error &&
        courses.length === 0 && (
          <div className="
            flex
            flex-col
            items-center
            justify-center
            rounded-xl
            border
            border-dashed
            border-gray-300 dark:border-zinc-600
            bg-white dark:bg-zinc-900
            py-20
          ">

            <div className="
              mb-4
              flex
              h-14
              w-14
              items-center
              justify-center
              rounded-full
              bg-gray-100 dark:bg-zinc-800
            ">
              <BookOpen
                size={26}
                className="text-gray-500 dark:text-zinc-400"
              />
            </div>

            <h2 className="text-lg font-medium text-gray-900 dark:text-zinc-100">
              No courses yet
            </h2>

            <p className="mt-1 text-sm text-gray-500 dark:text-zinc-400">
              Create your first course to get started.
            </p>

            <button
              onClick={() =>
                navigate("/courses/create")
              }
              className="
                mt-5
                rounded-lg
                bg-black
                px-4
                py-2
                text-sm
                font-medium
                text-white
                hover:bg-gray-800
              "
            >
              Create Course
            </button>

          </div>
        )}


      {/* Course Grid */}
      {!loading &&
        !error &&
        courses.length > 0 && (
          <div className="
  grid
  grid-cols-2
  gap-3
  sm:grid-cols-3
  lg:grid-cols-4
  xl:grid-cols-5
">

            {courses.map((course) => (
              <div
                key={course.id}
                onClick={() =>
                  navigate(`/my-course/${course.id}`)
                }
                className="
        cursor-pointer
        overflow-hidden
        rounded-lg
        border
        border-gray-200 dark:border-zinc-700
        bg-white dark:bg-zinc-900
        shadow-sm
        transition
        hover:-translate-y-0.5
        hover:shadow-md
      "
              >

                {/* Thumbnail */}
                <div className="h-24 bg-gray-100 dark:bg-zinc-800">

                  {course.thumbnail ? (
                    <img
                      src={course.thumbnail}
                      alt={course.title}
                      className="
              h-full
              w-full
              object-cover
            "
                    />
                  ) : (
                    <div className="
            flex
            h-full
            items-center
            justify-center
          ">
                      <BookOpen
                        size={20}
                        className="text-gray-400 dark:text-zinc-500"
                      />
                    </div>
                  )}

                </div>


                {/* Content */}
                <div className="p-2.5">

                  <div className="
          mb-1
          flex
          items-start
          justify-between
          gap-1
        ">

                    <h2 className="
            line-clamp-2
            text-xs
            font-semibold
            text-gray-900 dark:text-zinc-100
          ">
                      {course.title}
                    </h2>

                    <span className="
            shrink-0
            rounded-full
            bg-gray-100 dark:bg-zinc-800
            px-1.5
            py-0.5
            text-[10px]
            capitalize
            text-gray-600 dark:text-zinc-300
          ">
                      {course.level}
                    </span>

                  </div>


                  {course.description && (
                    <p className="
            mb-2
            line-clamp-1
            text-[11px]
            text-gray-500 dark:text-zinc-400
          ">
                      {course.description}
                    </p>
                  )}


                  {/* Footer */}
                  <div className="
          flex
          items-center
          justify-between
          border-t
          border-gray-100 dark:border-zinc-800
          pt-1.5
        ">

                    <span className="
            rounded-full
            bg-gray-100 dark:bg-zinc-800
            px-1.5
            py-0.5
            text-[10px]
            capitalize
            text-gray-600 dark:text-zinc-300
          ">
                      {course.status}
                    </span>

                    <span className="
            text-xs
            font-medium
            text-gray-900 dark:text-zinc-100
          ">
                      {course.isPaid
                        ? `₹${course.price}`
                        : "Free"}
                    </span>

                  </div>

                </div>

              </div>
            ))}

          </div>
        )}

    </div>
  );
};

export default CourseMainPage;


