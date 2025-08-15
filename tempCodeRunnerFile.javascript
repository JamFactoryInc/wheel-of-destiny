
for (let i = 0; i < 10; i++ ) {
    let pat = []
    for (let j = 0; j <= i; j++) {
        pat.push(`$d${j}:tt`)
    }
    let sam = []
    for (let j = 0; j <= i; j++) {
        sam.push(`($($s${j}:tt)*)`)
    }
    let res = []
    for (let j = 0; j <= i; j++) {
        res.push(`$($s${j})*`)
    }

    console.log(`( ($name:ident) ($($args:tt)*) (${pat.join(" ")}) (${sam.join(" ")} $($sample:tt)*) ) => { $name ! ($($args)* ${res.join(" ")}) };`)
}
