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
      <CardContent>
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
      </CardContent>
    </Card>
  );
}

export default AboutTable;
