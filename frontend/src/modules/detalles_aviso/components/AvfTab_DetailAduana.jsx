import React from "react";
import {
  Table,
  TableHead,
  TableHeader,
  TableBody,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronDown } from "lucide-react";
export const Tab_DetailAduana = () => {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Clave aduana</TableHead>

          <TableHead>Aduana</TableHead>

          <TableHead>Detalle</TableHead>
        </TableRow>
      </TableHeader>

      <TableBody>
        <TableRow>
          <TableCell className="font-medium">
            <Badge className="bg-[#691C32] hover:bg-[#521527] text-white p-2 rounded-lg">
              080
            </Badge>
          </TableCell>
          <TableCell>COATZACOALCOS</TableCell>
          <TableCell>
            <Button
              size="icon"
              className="bg-[#691C32] hover:bg-[#521527] text-white p-2 rounded-lg"
            >
              <ChevronDown />
            </Button>
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
};

export default Tab_DetailAduana;
