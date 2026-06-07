import { createBrowserRouter } from "react-router-dom";
import { RootLayout } from "@/layout/RootLayout";
import { UsersPage } from "@/modules/users/UsersPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <RootLayout />,
    children: [{ index: true, element: <UsersPage /> }],
  },
]);
