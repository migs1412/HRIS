<<<<<<< HEAD
﻿export default function HomePage() {
    return <div>Welcome to Home</div>;
=======
﻿import AnnouncementWidget from "../../components/announcement/AnnouncementWidget"

export default function HomePage() {

    return (

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">

            <AnnouncementWidget />

        </div>

    );

>>>>>>> 27a06ed (Additional)
}