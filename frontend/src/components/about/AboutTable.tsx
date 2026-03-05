import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "../ui/card";
import { Table, TableBody, TableCell, TableRow } from "../ui/table";
import { ThirdPartyData } from "@/lib/types";

// props are a subset of thirdpartydata
type AboutTableProps = Pick<
  ThirdPartyData,
  | "name"
  | "alternateNames"
  | "corporateRegistrationNumber"
  | "address"
  | "country"
  | "website"
  | "relationshipStatus"
  | "thirdPartyId"
  | "postalCode"
  | "city"
  | "region"
  | "dateUpdated"
  | "requestorFullName"
  | "requestorEmail"
  | "submissionType"
>;

function AboutTable({
  name,
  alternateNames,
  corporateRegistrationNumber,
  address,
  country,
  website,
  relationshipStatus,
  thirdPartyId,
  city,
  region,
  dateUpdated,
  requestorFullName,
  requestorEmail,
  submissionType,
}: AboutTableProps) {
  const fields = {
    "Company Name": name,
    "Alternate Company Name(s)": alternateNames.join(", "),
    "Corporate Registration Number": corporateRegistrationNumber,
    Address: address,
    City: city,
    Region: region,
    Country: country,
    Website: website,
    "Relationship Status": relationshipStatus,
    "3rd-Party ID": String(thirdPartyId),
  };

  // some of the website names don't have https:// prefix, which makes it messed up when you click the link, so need to get fullURL
  const getFullUrl = (url: string) => {
    if (!url) {
      return "";
    }
  
    if (url.startsWith("http://") || url.startsWith("https://")) {
      return url;
    }

    // add https
    return `https://${url}`;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>About</CardTitle>
      </CardHeader>
      <CardContent className="flex h-full">
        <Table>
          <TableBody>
            {Object.entries(fields).map(([label, value]) => (
              <TableRow key={label}>
                <TableCell className="font-medium w-1/2 py-4">{label}</TableCell>
                <TableCell className="text-right py-4">
                  {label === "Website" && value ? (
                    <a
                      href={getFullUrl(value)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:underline"
                    >
                      {getFullUrl(value)}
                    </a>
                  ) : (
                    value || "—"
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <div className="grid grid-cols-2 text-sm border-l pl-3 ml-3 min-w-xs">
          {/* Last Updated */}
          <div className="flex flex-col">
            <span className="text-gray-600">Last Updated</span>
            <span className="font-medium">{dateUpdated}</span>
          </div>

          {/* Profile Requested By */}
          <div className="flex flex-col">
            <span className="text-gray-600">Profile requested By</span>
            <span className="font-medium">{requestorFullName}</span>
          </div>

          {/* Profile Owner */}
          <div className="flex flex-col">
            <span className="text-gray-600">Profile owner</span>
            <span className="font-medium">{requestorEmail}</span>
          </div>

          {/* Submission Type */}
          <div className="flex flex-col">
            <span className="text-gray-600">Submission Type</span>
            <span className="font-medium">{submissionType}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default AboutTable;
