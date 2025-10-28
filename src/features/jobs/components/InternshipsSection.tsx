import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@components/ui/input";
import { Skeleton } from "@components/ui/skeleton";
import { Search, Building, MapPin } from "lucide-react";
import { fetchInternships } from '@services/api';
import InternshipCard from "./InternshipCard";

const InternshipsSection = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [company, setCompany] = useState("");
  const [location, setLocation] = useState("");

  const { data: internships, isLoading } = useQuery({
    queryKey: ["internships", company, location],
    queryFn: () => fetchInternships({ company, location }),
  });

  const filteredInternships = internships?.filter(
    (internship) =>
      internship.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      internship.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
      internship.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const renderSkeletonCards = () =>
    Array(4).fill(0).map((_, index) => (
      <div key={index} className="bg-card rounded-2xl shadow-md p-6 border">
        <div className="flex items-start gap-4">
          <Skeleton className="w-14 h-14 rounded-lg" />
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <Skeleton className="h-5 w-1/3 mb-2" />
              <Skeleton className="h-5 w-20 rounded-full" />
            </div>
            <Skeleton className="h-4 w-1/4 mb-3" />
            <div className="flex flex-wrap gap-3 mb-4">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-24" />
            </div>
            <Skeleton className="h-9 w-28 rounded-lg" />
          </div>
        </div>
      </div>
    ));

  return (
    <section className="min-h-screen bg-muted/30 pt-24 pb-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold mb-2">
              <span className="bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-4 py-2 rounded-lg">
                Internship Opportunities 🎓
              </span>
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mt-3">
              Launch your career with amazing internships
            </p>
          </div>

          <div className="flex flex-col md:flex-row gap-3 w-full md:w-auto">
            {/* Search input */}
            <div className="relative w-full md:w-64">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                className="pl-10 pr-4 w-full"
                placeholder="Search internships..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {/* Company filter with icon and label */}
            <div className="relative md:w-48">
              <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Company"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="pl-10 pr-4 w-full"
                aria-label="Filter by company name"
              />
            </div>

            {/* Location filter with icon and label */}
            <div className="relative md:w-48">
              <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="pl-10 pr-4 w-full"
                aria-label="Filter by location"
              />
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {isLoading
            ? renderSkeletonCards()
            : filteredInternships?.map((internship, index) => (
                <InternshipCard key={index} internship={internship} />
              ))}

          {!isLoading && filteredInternships?.length === 0 && (
            <div className="text-center py-12 bg-card rounded-2xl border shadow-sm">
              <div className="text-5xl mb-4">🔍</div>
              <h3 className="text-lg font-semibold mb-2">No internships found</h3>
              <p className="text-muted-foreground">
                Try adjusting your search terms or check back later for new opportunities.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default InternshipsSection;