"use client"

import { Download } from "lucide-react"
import { BaseNode } from "./base-node"

export function OutputNode({ data }) {
  return (
    <BaseNode data={data} type="output" icon={<Download className="w-4 h-4" />} color="bg-red-500" hasOutputs={false}>
      <div>
        <div>File: {data.fileName}</div>
        <div>Include header: {data.includeHeader ? "Yes" : "No"}</div>
      </div>
    </BaseNode>
  )
}
