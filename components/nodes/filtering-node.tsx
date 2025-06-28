"use client"

import { Filter } from "lucide-react"
import { BaseNode } from "./base-node"

export function FilteringNode({ data }) {
  return (
    <BaseNode data={data} type="filtering" icon={<Filter className="w-4 h-4" />} color="bg-yellow-500">
      <div>
        <div>Error handling: {data.errorHandling}</div>
        <div>Conditions: {data.conditions?.length || 0}</div>
      </div>
    </BaseNode>
  )
}
