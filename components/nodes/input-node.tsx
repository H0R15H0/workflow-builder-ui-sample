"use client"

import { FileText } from "lucide-react"
import { BaseNode } from "./base-node"

export function InputNode({ data }) {
  return (
    <BaseNode data={data} type="input" icon={<FileText className="w-4 h-4" />} color="bg-blue-500" hasInputs={false}>
      <div>
        <div>File: {data.fileName || "Not set"}</div>
        <div>Delimiter: {data.delimiter}</div>
        <div>Header: {data.hasHeader ? "Yes" : "No"}</div>
      </div>
    </BaseNode>
  )
}
