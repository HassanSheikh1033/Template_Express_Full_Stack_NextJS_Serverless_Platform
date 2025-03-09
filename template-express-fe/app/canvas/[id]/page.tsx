

export default function canvas({ params }: { params: { id: string } }) {

    const id = params.id

    console.log("id", id)

    return (
        <div>canvas</div>
    )
}