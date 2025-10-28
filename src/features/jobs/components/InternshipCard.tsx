import { Internship } from "../types/index";
import { Briefcase, MapPin, Calendar, Building, Clock } from "lucide-react";
import { Button } from "@components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@components/ui/avatar";
import { motion } from "framer-motion";

interface InternshipCardProps {
  internship: Internship;
}

const InternshipCard: React.FC<InternshipCardProps> = ({ internship }) => {
  // Get company initials for the logo fallback
  const getCompanyInitials = (companyName: string) => {
    return companyName
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };
  
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5 }}
      transition={{ duration: 0.3 }}
      className="group relative overflow-hidden rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-700 shadow-md hover:shadow-lg transition-all duration-300 p-6"
    >
      {/* Subtle Gradient Overlay on Hover */}
      <div className="absolute inset-0 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800/50 dark:to-gray-900/50 opacity-0 group-hover:opacity-50 transition-opacity duration-300 pointer-events-none" />
      
      <div className="relative flex items-start gap-4">
        <motion.div 
          whileHover={{ scale: 1.05 }}
          transition={{ type: "spring", stiffness: 300 }}
          className="flex-shrink-0"
        >
          <Avatar className="h-14 w-14 rounded-lg bg-gray-100 dark:bg-gray-800 shadow-sm">
            <AvatarImage 
              src={internship.logo} 
              alt={`${internship.company} logo`} 
              className="object-cover"
            />
            <AvatarFallback className="rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-bold">
              {getCompanyInitials(internship.company)}
            </AvatarFallback>
          </Avatar>
        </motion.div>
        
        <div className="flex-1">
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-bold text-lg text-gray-900 dark:text-white">
              {internship.title}
            </h3>
            <motion.span 
              whileHover={{ scale: 1.05 }}
              transition={{ type: "spring", stiffness: 400 }}
              className="px-3 py-1 text-xs font-semibold rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 flex-shrink-0"
            >
              Internship
            </motion.span>
          </div>
          
          <div className="mt-2">
            <p className="font-medium text-gray-700 dark:text-gray-300">{internship.company}</p>
          </div>
          
          <div className="mt-3 flex flex-wrap gap-3 items-center text-sm text-gray-600 dark:text-gray-400">
            <div className="flex items-center gap-1.5">
              <MapPin className="h-4 w-4" />
              <span>{internship.location}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Briefcase className="h-4 w-4" />
              <span>{internship.stipend}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="h-4 w-4" />
              <span>{internship.duration}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Calendar className="h-4 w-4" />
              <span>Posted {internship.postedAt}</span>
            </div>
          </div>
          
          <div className="mt-4">
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Button asChild className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-700 text-white font-medium px-6 rounded-lg shadow-sm hover:shadow-md transition-all">
                <a href={internship.applicationUrl} target="_blank" rel="noopener noreferrer">
                  Apply Now
                </a>
              </Button>
            </motion.div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default InternshipCard;