
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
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
  pagination?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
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

      if (result.success) {
        setCourses(result.data || []);
      } else {
        setError("Unable to fetch courses");
      }
    } catch (err) {
      console.error("Explore courses error:", err);
      setError("Something went wrong while fetching courses");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const formatPrice = (course: Course) => {
    if (!course.isPaid) return "Free";

    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(course.price);
  };

  if (loading) {
    return (
      <div className="explore-state">
        <div className="explore-spinner" />
        <p>Loading courses...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="explore-state">
        <p>{error}</p>
        <button onClick={fetchCourses}>Try Again</button>
      </div>
    );
  }

  return (
    <div className="explore-container">

      {/* Header */}
      <div className="explore-header">
        <div>
          <h1>Explore Courses</h1>
          <p>
            Discover new skills and expand your knowledge.
          </p>
        </div>

        <span className="course-count">
          {courses.length} Courses
        </span>
      </div>

      {/* Course List */}
      {courses.length === 0 ? (
        <div className="explore-state">
          <h3>No courses available</h3>
          <p>Check back later for new courses.</p>
        </div>
      ) : (
        <div className="course-grid">

          {courses.map((course) => (
            <div className="course-card" key={course.id}>

              {/* Thumbnail */}
              <div className="course-image">
                {course.thumbnail || course.banner ? (
                  <img
                    src={course.thumbnail || course.banner}
                    alt={course.title}
                  />
                ) : (
                  <div className="course-image-placeholder">
                    📚
                  </div>
                )}

                <span
                  className={`course-price ${course.isPaid ? "paid" : "free"
                    }`}
                >
                  {formatPrice(course)}
                </span>
              </div>

              {/* Course Information */}
              <div className="course-content">

                <div className="course-meta">
                  <span>{course.level}</span>
                  <span>{course.language}</span>
                </div>

                <h3>{course.title}</h3>

                <p className="course-description">
                  {course.description ||
                    "Explore this course and start learning new skills."}
                </p>

                {/* Course Features */}
                <div className="course-features">
                  <span>
                    {course.certificate
                      ? "🏆 Certificate"
                      : "📖 Course"}
                  </span>

                  <span>
                    {course.isPaid ? "💳 Paid" : "🆓 Free"}
                  </span>
                </div>

                {/* Footer */}
                <div className="course-footer">
                  <Link
                    to={`/courses/${course.slug}`}
                    className="course-details-btn"
                  >
                    View Details
                    <span>→</span>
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
