import { AppNavbar } from "../components/navbar.tsx";

const navItems = [
    { name: "Home", link: "#" },
    { name: "Report", link: "#report" },
    { name: "Found", link: "#found" },
    { name: "How it works", link: "#how-it-works" },
];

export const Home = () => {
    return (
        <div>
        <AppNavbar.Root>
            <AppNavbar.Body>
                <AppNavbar.Logo />
                <AppNavbar.Items items={navItems} />
                <AppNavbar.Button variant="dark" href="#login">
                    Log in
                </AppNavbar.Button>
            </AppNavbar.Body>
        </AppNavbar.Root>
        </div>
    );
};