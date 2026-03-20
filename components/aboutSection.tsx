import { Book } from "lucide-react";
import { Card } from "./ui/card";

export default function AboutSection(){
    return(
        <section className="w-full flex flex-row gap-4 px-[15vw]">
            <Card className="w-2/3 p-6">
                <h3 className="text-lg font-semibold flex gap-2"><Book /> O API</h3>
                <p className="dark:text-gray-400 text-gray-800 ">Lorem ipsum, dolor sit amet consectetur adipisicing elit. Quis molestiae repellendus vel amet rerum earum quae ex rem id quidem, iste voluptatibus perferendis? Provident quidem similique consequuntur exercitationem impedit qui.</p>
            </Card>
            <Card className="w-full p-6">
            <h3 className="text-lg font-semibold flex gap-2"><Book /> O API</h3>
                <p className="dark:text-gray-400 text-gray-800">Lorem ipsum, dolor sit amet consectetur adipisicing elit. Quis molestiae repellendus vel amet rerum earum quae ex rem id quidem, iste voluptatibus perferendis? Provident quidem similique consequuntur exercitationem impedit qui.
                Illum voluptatem nostrum aliquam ex fuga commodi ducimus praesentium assumenda repellat, officiis corporis? Cumque beatae saepe libero doloremque, debitis deleniti veniam nulla a, mollitia est recusandae aspernatur. Nulla, dignissimos necessitatibus.</p>
            </Card>
        </section>
    )
}