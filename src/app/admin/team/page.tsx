'use client'
import React from "react";
import ResourceList from "@/components/ui/ResourceList";

/**
 * Команда для страницы «О нас». Список берёт все карточки, включая скрытые
 * (/api/team/all): сайт видит только опубликованные, а редактору нужны все.
 */
const Team = () => (
  <ResourceList
    titleKey="nav.team"
    endpoint="/api/team/all"
    addHref="/admin/team/add"
    editHref={(row) => `/admin/team/edit/${row.id}`}
    deleteEndpoint={(row) => `/api/team/${row.id}`}
    rowLabel={(row) => String(row.name_ru || row.name_en || row.name_tk || row.id)}
    columns={[
      { headerKey: "common.image", field: "photo", image: true, className: "w-24" },
      { headerKey: "team.name", field: "name", localized: true, className: "w-56" },
      { headerKey: "team.role", field: "role", localized: true },
      { headerKey: "team.published", field: "is_published", className: "w-32", render: (row) => (row.is_published ? "✓" : "—") },
    ]}
    searchFields={["name_ru", "name_en", "name_tk", "role_ru", "role_en"]}
  />
);

export default Team;
