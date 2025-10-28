import { useQuery } from "@tanstack/react-query";
import { fetchJobs } from '@services/api';
import JobCard from "./JobCard";
import { Input } from "@components/ui/input";
import { Button } from "@components/ui/button";
import { Skeleton } from "@components/ui/skeleton";
import { Search } from "lucide-react";
import { useState } from "react";

const JobsSection = () => {
  const { data: jobs, isLoading } = useQuery({
    queryKey: ["jobs"],
    queryFn: fetchJobs,
  });

  const [searchTerm, setSearchTerm] = useState("");
  
  const filteredJobs = jobs?.filter(
    (job) =>
      job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.skills.some((skill) =>
        skill.toLowerCase().includes(searchTerm.toLowerCase())
      )
  );

  const renderSkeletonCards = () => {
    return Array(4)
      .fill(0)
      .map((_, index) => (
        <div key={index} className="bg-card rounded-2xl shadow-md p-6 border">
          <div className="flex items-start gap-4">
            <Skeleton className="w-14 h-14 rounded-lg" />
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <Skeleton className="h-5 w-1/3 mb-2" />
                <Skeleton className="h-5 w-16 rounded-full" />
              </div>
              <Skeleton className="h-4 w-1/4 mb-3" />
              <div className="flex flex-wrap gap-3 mb-3">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-24" />
              </div>
              <Skeleton className="h-4 w-full mb-1" />
              <Skeleton className="h-4 w-3/4 mb-3" />
              <div className="flex flex-wrap gap-2 mb-4">
                <Skeleton className="h-6 w-16 rounded-md" />
                <Skeleton className="h-6 w-16 rounded-md" />
                <Skeleton className="h-6 w-16 rounded-md" />
              </div>
              <Skeleton className="h-9 w-28 rounded-lg" />
            </div>
          </div>
        </div>
      ));
  };

  return (
    <section className="min-h-screen bg-muted/30 pt-24 pb-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold mb-2">
              <span className="bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 px-4 py-2 rounded-lg">
                Job Opportunities 💼
              </span>
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mt-3">
              Discover your next career opportunity
            </p>
          </div>
          
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              className="pl-10 pr-4 w-full"
              placeholder="Search jobs, companies, skills..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-6">
          {isLoading
            ? renderSkeletonCards()
            : filteredJobs?.map((job) => <JobCard key={job.id} job={job} />)}
          
          {!isLoading && filteredJobs?.length === 0 && (
            <div className="text-center py-12 bg-card rounded-2xl border shadow-sm">
              <div className="text-5xl mb-4">🔍</div>
              <h3 className="text-lg font-semibold mb-2">No jobs found</h3>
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

export default JobsSection;