
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  MapPin,
  Pencil,
  Users,
  Globe,
  Mail,
  Phone,
  ShieldCheck,
  GraduationCap,
} from "lucide-react";

import { getMyCampuses } from "../../../configuration/campusConfiguration";
import type { Campus } from "../../../types/campus";
import Button from "../../../components/user-interface/Button";
import CampusFormModal from "../CampusFromModal";
import CampusInfoCard from "./CampusInfoCard";
import CampusManagementSidebar, {
  type CampusManagementSection,
} from "./CampusManagementSidebar";

export default function ManageMyCampus() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const campusId = searchParams.get("campusId");

  const [campus, setCampus] = useState<Campus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [section, setSection] =
    useState<CampusManagementSection>("overview");
  const [editOpen, setEditOpen] = useState(false);

  // Load campus details
  const loadCampus = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await getMyCampuses();

      const found = (response.data.data ?? []).find(
        (item) => item.id === campusId
      );

      if (!found) {
        setCampus(null);
        setError("We couldn't find that campus in your account.");
      } else {
        setCampus(found);
      }
    } catch (err) {
      console.error("Failed to load campus:", err);
      setError("Unable to load campus details. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [campusId]);

  useEffect(() => {
    void loadCampus();
  }, [loadCampus]);

  // Loading state
  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-gray-50 dark:bg-gray-950">
        <div className="flex flex-col items-center gap-3">
          <div className="h-9 w-9 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
            Loading campus workspace...
          </p>
        </div>
      </div>
    );
  }

  // Error state
  if (!campus || error) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-gray-50 px-4 dark:bg-gray-950">
        <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600 dark:bg-red-950 dark:text-red-400">
            <BookOpen size={25} />
          </div>

          <h1 className="text-xl font-bold text-gray-900 dark:text-white">
            Campus unavailable
          </h1>

          <p className="mt-2 text-sm leading-6 text-gray-500 dark:text-gray-400">
            {error ||
              "Choose a campus from My Campuses to open its workspace."}
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button
              variant="secondary"
              onClick={() => navigate("/my-campus")}
            >
              <ArrowLeft size={16} />
              Back to My Campuses
            </Button>

            <Button onClick={() => void loadCampus()}>
              Try again
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const location = [campus.city, campus.state, campus.country]
    .filter(Boolean)
    .join(", ");

  const createdDate = new Date(campus.createdAt).toLocaleDateString(
    undefined,
    {
      month: "long",
      day: "numeric",
      year: "numeric",
    }
  );

  const campusType = campus.type.replaceAll("_", " ");
  const campusVisibility = campus.visibility.replaceAll("_", " ");

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-gray-50 dark:bg-gray-950">

      {/* ================= CAMPUS HEADER ================= */}

      <header className="border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">



        {/* Campus identity and actions */}
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 pb-5 sm:flex-row sm:items-end sm:justify-between">

          <div className="flex min-w-0 items-end gap-3">

            {/* Campus logo */}
            {campus.logoUrl ? (
              <img
                src={campus.logoUrl}
                alt={`${campus.name} logo`}
                className="h-16 w-16 shrink-0 rounded-xl border-4 border-white bg-white object-cover shadow-md dark:border-gray-900"
              />
            ) : (
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border-4 border-white bg-blue-600 text-2xl font-bold text-white shadow-md dark:border-gray-900">
                {campus.name.charAt(0).toUpperCase()}
              </div>
            )}

            {/* Campus information */}
            <div className="min-w-0 pb-1">
              <h1 className="truncate text-xl font-bold text-gray-900 sm:text-2xl dark:text-white">
                {campus.name}
              </h1>

              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-gray-500 dark:text-gray-400">
                <span className="capitalize">{campusType}</span>

                {location && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin size={14} />
                    {location}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Header actions */}
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => navigate("/my-campus")}
            >
              <ArrowLeft size={16} />
              My campuses
            </Button>

            <Button
              size="sm"
              onClick={() => setEditOpen(true)}
            >
              <Pencil size={15} />
              Edit campus
            </Button>
          </div>
        </div>
      </header>

      {/* ================= MAIN WORKSPACE ================= */}

      <div className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-3 py-5 sm:px-4 md:flex-row md:gap-6 lg:py-7">

        {/* Sidebar */}
        <aside className="w-full shrink-0 md:w-60 lg:w-64">
          <CampusManagementSidebar
            active={section}
            onChange={setSection}
          />
        </aside>

        {/* Main content */}
        <main className="min-w-0 flex-1 pb-8">

          {/* ================= OVERVIEW ================= */}

          {section === "overview" && (
            <>
              <div className="mb-6">
                <div className="flex items-center gap-2">
                  <GraduationCap
                    size={21}
                    className="text-blue-600 dark:text-blue-400"
                  />

                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                    Campus dashboard
                  </h2>
                </div>

                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  An overview of {campus.name} and its profile.
                </p>
              </div>

              {/* Statistics cards */}
              <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <CampusInfoCard
                  label="Campus type"
                  value={campusType}
                  icon={<BookOpen size={16} />}
                />

                <CampusInfoCard
                  label="Visibility"
                  value={campusVisibility}
                  icon={<Users size={16} />}
                />

                <CampusInfoCard
                  label="Created"
                  value={createdDate}
                  icon={<CalendarDays size={16} />}
                />
              </div>

              {/* Campus overview cards */}
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">

                {/* About campus */}
                <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-6">
                  <div className="mb-4 flex items-center gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
                      <BookOpen size={18} />
                    </div>

                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      About this campus
                    </h3>
                  </div>

                  <p className="whitespace-pre-wrap text-sm leading-7 text-gray-600 dark:text-gray-300">
                    {campus.description ||
                      "Add a description to tell learners about your campus."}
                  </p>
                </section>

                {/* Campus profile */}
                <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-6">
                  <div className="mb-4 flex items-center gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400">
                      <ShieldCheck size={18} />
                    </div>

                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      Campus profile
                    </h3>
                  </div>

                  <dl className="grid gap-4 sm:grid-cols-2">

                    <div>
                      <dt className="text-xs font-medium uppercase tracking-wide text-gray-400">
                        Status
                      </dt>
                      <dd className="mt-1 text-sm font-semibold capitalize text-gray-900 dark:text-white">
                        {campus.status.replaceAll("_", " ")}
                      </dd>
                    </div>

                    <div>
                      <dt className="text-xs font-medium uppercase tracking-wide text-gray-400">
                        Verification
                      </dt>
                      <dd className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-gray-900 dark:text-white">
                        {campus.isVerified ? (
                          <>
                            <ShieldCheck size={15} className="text-green-500" />
                            Verified
                          </>
                        ) : (
                          "Not verified"
                        )}
                      </dd>
                    </div>

                    <div className="min-w-0">
                      <dt className="text-xs font-medium uppercase tracking-wide text-gray-400">
                        Website
                      </dt>
                      <dd className="mt-1 break-all text-sm font-medium text-blue-600 dark:text-blue-400">
                        {campus.website ? (
                          <a
                            href={campus.website}
                            target="_blank"
                            rel="noreferrer"
                            className="hover:underline"
                          >
                            {campus.website}
                          </a>
                        ) : (
                          "Not provided"
                        )}
                      </dd>
                    </div>

                    <div className="min-w-0">
                      <dt className="text-xs font-medium uppercase tracking-wide text-gray-400">
                        Contact email
                      </dt>
                      <dd className="mt-1 break-all text-sm font-medium text-gray-900 dark:text-white">
                        {campus.email || "Not provided"}
                      </dd>
                    </div>
                  </dl>
                </section>
              </div>
            </>
          )}

          {/* ================= DETAILS ================= */}

          {section === "details" && (
            <>
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                    Campus details
                  </h2>

                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    Review the information shown on your campus profile.
                  </p>
                </div>

                <Button
                  size="sm"
                  onClick={() => setEditOpen(true)}
                >
                  <Pencil size={15} />
                  Edit details
                </Button>
              </div>

              <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-6">
                <div className="mb-5 flex items-center gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
                    <BookOpen size={18} />
                  </div>

                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    General information
                  </h3>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  <CampusInfoCard
                    label="Campus name"
                    value={campus.name}
                  />

                  <CampusInfoCard
                    label="Campus type"
                    value={campusType}
                  />

                  <CampusInfoCard
                    label="Visibility"
                    value={campusVisibility}
                  />

                  <CampusInfoCard
                    label="Country"
                    value={campus.country}
                  />

                  <CampusInfoCard
                    label="State / region"
                    value={campus.state}
                  />

                  <CampusInfoCard
                    label="City"
                    value={campus.city}
                  />

                  <CampusInfoCard
                    label="Address"
                    value={campus.address}
                  />

                  <CampusInfoCard
                    label="Website"
                    value={
                      campus.website ? (
                        <a
                          href={campus.website}
                          target="_blank"
                          rel="noreferrer"
                          className="break-all text-blue-600 hover:underline dark:text-blue-400"
                        >
                          {campus.website}
                        </a>
                      ) : (
                        "Not provided"
                      )
                    }
                  />

                  <CampusInfoCard
                    label="Email"
                    value={campus.email || "Not provided"}
                  />

                  <CampusInfoCard
                    label="Phone"
                    value={campus.phone || "Not provided"}
                  />

                  <CampusInfoCard
                    label="Status"
                    value={campus.status.replaceAll("_", " ")}
                  />

                  <CampusInfoCard
                    label="Verification"
                    value={campus.isVerified ? "Verified" : "Not verified"}
                  />
                </div>
              </div>
            </>
          )}

          {/* ================= COURSES ================= */}

          {section === "courses" && (
            <SectionPlaceholder
              title="Courses"
              description="Courses connected to this campus will appear here when they are available."
            />
          )}

          {/* ================= PEOPLE ================= */}

          {section === "people" && (
            <SectionPlaceholder
              title="People"
              description="Manage instructors, staff, and learners associated with this campus."
            />
          )}

          {/* ================= SETTINGS ================= */}

          {section === "settings" && (
            <>
              <SectionPlaceholder
                title="Campus settings"
                description="Update campus profile details and visibility from this workspace."
              />

              <div className="mt-5 flex justify-end">
                <Button onClick={() => setEditOpen(true)}>
                  <Pencil size={15} />
                  Edit campus profile
                </Button>
              </div>
            </>
          )}

        </main>
      </div>

      {/* ================= EDIT CAMPUS MODAL ================= */}

      <CampusFormModal
        open={editOpen}
        campus={campus}
        onClose={() => setEditOpen(false)}
        onSaved={async () => {
          setEditOpen(false);
          await loadCampus();
        }}
      />
    </div>
  );
}

// ================= SECTION PLACEHOLDER =================

function SectionPlaceholder({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-14 text-center shadow-sm dark:border-gray-700 dark:bg-gray-900">

      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
        <GraduationCap size={26} />
      </div>

      <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
        {title}
      </h2>

      <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-gray-500 dark:text-gray-400">
        {description}
      </p>
    </div>
  );
}
