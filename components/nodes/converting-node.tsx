"use client"

import { RefreshCw } from "lucide-react"
import { BaseNode } from "./base-node"

export function ConvertingNode({ data }) {
  return (
    <BaseNode data={data} type="converting" icon={<RefreshCw className="w-4 h-4" />} color="bg-orange-500">
      <div>
        <div>Mappings: {data.mappings?.length || 0}</div>
      </div>
    </BaseNode>
  )
}
